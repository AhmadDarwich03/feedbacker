DROP PROCEDURE IF EXISTS create_account;
DROP PROCEDURE IF EXISTS create_survey;
DROP PROCEDURE IF EXISTS add_question;

DROP FUNCTION IF EXISTS get_hashed_token;
DROP FUNCTION IF EXISTS add_token;
DROP FUNCTION IF EXISTS check_login_credentials;
DROP FUNCTION IF EXISTS check_token;

DROP FUNCTION IF EXISTS get_user_surveys;
DROP FUNCTION IF EXISTS check_owner;
DROP FUNCTION IF EXISTS get_user_survey;
DROP FUNCTION IF EXISTS get_all_surveys;
DROP FUNCTION IF EXISTS check_access;
DROP FUNCTION IF EXISTS get_all_users;
DROP FUNCTION IF EXISTS update_question_position;
DROP FUNCTION IF EXISTS grant_access_by_email;
DROP FUNCTION IF EXISTS answer_question;
DROP FUNCTION IF EXISTS admin_create_account;


/* procedures */
CREATE PROCEDURE create_account(
    firstname VARCHAR(255),
    lastname VARCHAR(255),
    email VARCHAR(255),
    password VARCHAR(255),
    role ROLES,
    verification_token VARCHAR
)
LANGUAGE SQL
AS $$
    INSERT INTO accounts ( firstname, lastname, email, password, role, verified, verification_token)
    VALUES ( firstname, lastname, LOWER(email), crypt(password, gen_salt('bf')), role::ROLES, FALSE, verification_token);
$$;

CREATE PROCEDURE admin_create_account(
    firstname VARCHAR(255),
    lastname VARCHAR(255),
    email VARCHAR(255),
    password VARCHAR(255),
    role ROLES
)
LANGUAGE SQL
AS $$
    INSERT INTO accounts ( firstname, lastname, email, password, role, verified)
    VALUES ( firstname, lastname, email, crypt(password, gen_salt('bf')), role::ROLES, TRUE);
$$;

CREATE PROCEDURE create_survey(
    creator INT,
    title VARCHAR(255),
    description TEXT
)
LANGUAGE SQL
AS $$
    INSERT INTO surveys (creator, title, description)
    VALUES (creator, title, description);
$$;

CREATE PROCEDURE add_question(
    survey_id INT,
    question TEXT,
    question_position INT,
    answer_type ANSWER_TYPES
)
LANGUAGE SQL
AS $$
    INSERT INTO questions (survey_id, question, answer_type, position)
    VALUES (survey_id, question, answer_type, question_position);
$$;


CREATE PROCEDURE answer_question(
    question_id INT,
    survey_id INT,
    yes_no_answer BOOLEAN,
    scale_answer INT,
    text_answer TEXT,
    traffic_light_answer TRAFFIC_LIGHTS,
    answer_type ANSWER_TYPES,
    anon_id VARCHAR(255)
)
LANGUAGE SQL
AS $$
    INSERT INTO answers (question_id, survey_id, yes_no_answer, scale_answer, text_answer, traffic_light_answer, answer_type, anon_id)
    VALUES (question_id, survey_id, yes_no_answer, scale_answer, text_answer, traffic_light_answer, answer_type, anon_id);
$$;

CREATE PROCEDURE add_token(
    new_token VARCHAR(64),
    userID INT
)
LANGUAGE SQL
AS $$
    UPDATE accounts
    SET token = new_token
    WHERE id = userID
$$;

/* functions */
CREATE FUNCTION check_login_credentials(
    user_email VARCHAR(255),
    user_password VARCHAR(255)
)
RETURNS TABLE (id INT, role ROLES)
LANGUAGE SQL
AS $$
    SELECT id, role
    FROM accounts
    WHERE email = LOWER(user_email) 
    AND password = crypt(user_password, password)
    AND verified = TRUE;
$$;

CREATE FUNCTION get_hashed_token(
    userID INT
)
RETURNS VARCHAR(64)
LANGUAGE SQL
AS $$
    SELECT crypt(token, gen_salt('bf')) 
    FROM accounts 
    WHERE id = userID;
$$;

CREATE FUNCTION get_user_surveys(userId INT)
RETURNS TABLE (id INT, title VARCHAR(255), description TEXT, created_at TIMESTAMP)
LANGUAGE SQL
AS $$
    SELECT id, title, description, created_at
    FROM surveys
    WHERE creator = userId
    ORDER BY created_at DESC;
$$;

CREATE FUNCTION check_owner(userId INT, surveyId INT)
RETURNS BOOLEAN
LANGUAGE SQL
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM surveys
        WHERE id = surveyId AND creator = userId
    )
    OR EXISTS (
        SELECT 1
        FROM accounts
        WHERE id = userId AND role = 'admin'
    );
$$;

CREATE FUNCTION get_user_survey(userId INT, survey_id INT)
RETURNS TABLE (id INT, title VARCHAR(255), description TEXT, created_at TIMESTAMP)
LANGUAGE SQL
AS $$
    SELECT id, title, description, created_at
    FROM surveys
    WHERE creator = userId AND id = survey_id;
$$;

CREATE FUNCTION check_token(userId INT, token_to_check VARCHAR(64))
RETURNS BOOLEAN
LANGUAGE SQL
AS $$
    SELECT token_to_check = crypt(token, token_to_check)
    FROM accounts
    WHERE id = userID;
$$;

CREATE FUNCTION get_all_users()
RETURNS TABLE (id INT, firstname VARCHAR(255), lastname VARCHAR(255), email VARCHAR(255), role ROLES, verified BOOLEAN)
LANGUAGE SQL
AS $$
    SELECT id, firstname, lastname, email, role, verified
    FROM accounts;
$$;

CREATE FUNCTION get_all_surveys()
RETURNS TABLE (id INT, title VARCHAR(255), created_at TIMESTAMP, creator_name VARCHAR(255))
LANGUAGE SQL
AS $$
    SELECT 
        s.id,
        s.title,
        s.created_at,
        CONCAT(a.firstname, ' ', a.lastname) AS creator_name
    FROM surveys AS s
    JOIN accounts AS a ON s.creator = a.id
    ORDER BY created_at DESC;
$$;	

CREATE FUNCTION update_question_position(
    survey_id_param INT,
    question_id_param INT,
    new_position INT
)
RETURNS VOID
LANGUAGE SQL
AS $$
    UPDATE questions
    SET position = new_position
    WHERE survey_id = survey_id_param AND id = question_id_param;
$$;

CREATE FUNCTION check_access(
    survey_id_param INT,
    user_id_param INT
)
RETURNS BOOLEAN
LANGUAGE SQL
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM answer_access
        WHERE survey_id = survey_id_param AND account_id = user_id_param
    )
    OR EXISTS (
        SELECT 1
        FROM accounts
        WHERE id = user_id_param AND role = 'admin'
    );
$$;

CREATE FUNCTION grant_access_by_email(survey_id INT, email_param VARCHAR)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
    account_id INT;
BEGIN
    -- Retrieve the account_id based on the email
    SELECT id INTO account_id FROM accounts WHERE email = email_param;

    -- Check if the account exists
    IF account_id IS NULL THEN
        RAISE EXCEPTION 'Account with email % does not exist', email_param;
    END IF;

    -- Insert into answer_access table
    INSERT INTO answer_access (survey_id, account_id)
    VALUES (survey_id, account_id)
    ON CONFLICT DO NOTHING; -- Avoid duplicate entries
END;
$$;
