using System;
using System.Linq;
using System.Security.Cryptography;
using System.Threading.Tasks;
using backend.Models;
using backend.UserDataAccess;
using backend.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using System.Linq.Expressions;
using shortid;
using OfficeOpenXml;
using OfficeOpenXml.Table;


namespace backend.Controllers
{
    [Route("api/main")]
    public class MainController : Controller
    {
        private readonly DBManager dbManager;
        private readonly ILogger<MainController> _logger;
        private readonly RecaptchaService _recaptchaService;
        private readonly EmailService _emailService;

        public MainController(
            ILogger<MainController> logger,
            RecaptchaService recaptchaService,
            DBManager dbManager,
            EmailService emailService)
        {
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
            _recaptchaService = recaptchaService ?? throw new ArgumentNullException(nameof(recaptchaService));
            this.dbManager = dbManager ?? throw new ArgumentNullException(nameof(dbManager));
            _emailService = emailService ?? throw new ArgumentNullException(nameof(emailService));
        }


        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegistrationModel registration)
        {
            try
            {
                var isHuman = await _recaptchaService.VerifyRecaptchaAsync(registration.RecaptchaToken);
                if (!isHuman)
                {
                    return BadRequest(new { message = "reCAPTCHA verification failed." });
                }

                if (string.IsNullOrEmpty(registration.Email) || string.IsNullOrEmpty(registration.Password))
                {
                    return BadRequest(new { message = "Email and password are required." });
                }

                using (var dbCheck = dbManager.connect())
                {
                    string checkEmail = $"SELECT COUNT(*) FROM accounts WHERE email = '{registration.Email}';";
                    var check = dbManager.select(dbCheck, checkEmail);
                    var result = check.FirstOrDefault()?["count"] as long?;
                    bool exists = result.HasValue && result.Value > 0;

                    if (exists)
                    {
                        return BadRequest(new { message = "Failed to register user; user already exists." });
                    }
                }

                string token = Guid.NewGuid().ToString();

                using (var dbInsert = dbManager.connect())
                {
                    if (registration.Password.Length < 6)
                    {
                        return StatusCode(StatusCodes.Status400BadRequest, "Failed to register user; password must be at least 6 characters.");
                    }

                    var query = @$"
                        CALL create_account(
                            '{registration.FirstName}', 
                            '{registration.LastName}', 
                            '{registration.Email}', 
                            '{registration.Password}', 
                            '{registration.Role}', 
                            '{token}'
                        )";

                    if (dbManager.insert(dbInsert, query))
                    {
                        string verificationUrl = $"http://localhost:5173/verified/{token}";
                        string emailBody = $@"
                            <p>Klicka på länken nedan för att verifiera ditt konto:</p>
                            <a href=""{verificationUrl}"">Verifiera mitt konto</a>
                        ";

                        var emailSent = await _emailService.SendEmail(registration.Email.ToLower(), "Verifiera ditt konto för Feedbacker", emailBody);
                        if (!emailSent)
                        {
                            _logger.LogError("Failed to send verification email.");
                            return StatusCode(500, new { message = "Failed to send verification email." });
                        }

                        return Ok(new { message = "User registered successfully. Verification email sent." });
                    }
                    else
                    {
                        _logger.LogError("Failed to register user; database error.");
                        return BadRequest(new { message = "Failed to register user; database error." });
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while registering a new user.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to register user." });
            }
        }

        [HttpPost("confirm")]
        public IActionResult ConfirmAccount(string token)
        {
            using var db = dbManager.connect();

            try
            {
                string selectQuery = $@"
                    SELECT email, verified
                    FROM accounts
                    WHERE verification_token = '{token}'
                    LIMIT 1
                ";

                var rows = dbManager.select(db, selectQuery);

                if (rows.Count == 0)
                {
                    return BadRequest(new { message = "Invalid or expired token." });
                }

                bool isVerified = (bool)rows[0]["verified"];
                if (isVerified)
                {
                    return Ok(new { message = "Account is already verified." });
                }

                string updateQuery = $@"
                    UPDATE accounts
                    SET verified = TRUE,
                        verification_token = NULL
                    WHERE verification_token = '{token}'
                ";

                int rowsAffected = dbManager.update(db, updateQuery);
                db.Close();

                if (rowsAffected > 0)
                {
                    return Ok(new { message = "Account verified successfully." });
                }
                else
                {
                    return BadRequest(new { message = "Failed to verify account." });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[ERROR] Failed to verify account: {ex.Message}");
                return StatusCode(500, new { message = "Internal server error." });
            }
            finally
            {
                db.Close();
            }
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] UpdateRequest forgotPasswordRequest)
        {
            try
            {
                if (string.IsNullOrEmpty(forgotPasswordRequest.Email))
                {
                    return BadRequest(new { message = "Email is required." });
                }

                using (var db = dbManager.connect())
                {
                    var query = @$"SELECT * FROM accounts WHERE email = '{forgotPasswordRequest.Email}'";
                    var user = dbManager.select(db, query);

                    if (user == null || user.Count == 0)
                    {
                        return BadRequest(new { message = "User not found." });
                    }

                    string token = Guid.NewGuid().ToString();

                    string resetUrl = $"http://localhost:5173/reset-password/{token}";
                    string emailBody = $@"
                        <p>Klicka på länken nedan för att återställa ditt lösenord:</p>
                        <a href=""{resetUrl}"">Återställ lösenord</a>
                    ";

                    query = @$"UPDATE accounts SET reset_token = '{token}' WHERE email = '{forgotPasswordRequest.Email}'";
                    dbManager.update(db, query);

                    var emailSent = await _emailService.SendEmail(forgotPasswordRequest.Email, "Återställ lösenord för Feedbacker", emailBody);
                    if (!emailSent)
                    {
                        _logger.LogError("Failed to send reset password email.");
                        return StatusCode(500, new { message = "Failed to send reset password email." });
                    }

                    return Ok(new { message = "Reset password email sent." });
                }
            }
            catch (NullReferenceException ex)
            {
                _logger.LogError(ex, "An error occurred while sending reset password email.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to send reset password email; email missing" });
            }
        }

        [HttpPost("reset-password")]
        public IActionResult ResetPassword([FromBody] UpdateRequest passwordRequest, string token)
        {
            if (string.IsNullOrEmpty(passwordRequest.NewPassword))
            {
                return BadRequest(new { message = "New password is required." });
            }

            using (var db = dbManager.connect())
            {
                var query = @$"UPDATE accounts SET password = crypt('{passwordRequest.NewPassword}', gen_salt('bf')) WHERE reset_token = '{token}'";
                int rowsAffected = dbManager.update(db, query);
                if (rowsAffected == 0)
                {
                    return BadRequest(new { message = "User not found." });
                }

                query = @$"UPDATE accounts SET reset_token = NULL where reset_token = '{token}'";
                dbManager.update(db, query);
            }

            return Ok(new { message = "Password updated successfully." });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginModel loginCredentials)
        {
            try
            {
                var isHuman = await _recaptchaService.VerifyRecaptchaAsync(loginCredentials.RecaptchaToken);
                if (!isHuman)
                {
                    return BadRequest(new { message = "reCAPTCHA verification failed." });
                }

                int? userID = null;
                string? role = null;

                using (var db = dbManager.connect())
                {
                    var query = @$"SELECT * FROM check_login_credentials('{loginCredentials.Email}', '{loginCredentials.Password}')";
                    var user = dbManager.select(db, query);

                    if (user == null || user.Count == 0)
                        return Unauthorized(new { Message = "Invalid email or password" });

                    var userData = user[0];
                    _logger.LogInformation($"User with email {loginCredentials.Email} logged in.");

                    userID = (int)userData["id"] as int?;
                    role = userData["role"]?.ToString();
                }

                using (var db = dbManager.connect())
                {
                    string token = createToken();

                    string saveTokenQuery = @$"CALL add_token('{token}', {userID})";
                    var result = dbManager.select(db, saveTokenQuery);
                }

                string? hashedToken = null;
                using (var db = dbManager.connect())
                {
                    var getTokenQuery = @$"SELECT * FROM get_hashed_token({userID})";
                    var result = dbManager.select(db, getTokenQuery);

                    if (result != null && result.Count > 0)
                        hashedToken = result[0]["get_hashed_token"]?.ToString();
                }

                if (hashedToken == null)
                    return StatusCode(StatusCodes.Status500InternalServerError, new { Message = "Failed to get token" });

                return Ok(new
                {
                    Message = "Login successful",
                    Token = hashedToken,
                    UserId = userID,
                    Role = role
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred when logging in.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to login user." });
            }
        }

        [HttpGet("survey/get-survey-questions")]
        public IActionResult GetSurveyQuestions([FromQuery] int surveyId)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"SELECT * FROM questions WHERE survey_id = '{surveyId}' ORDER BY position;";
                    var result = dbManager.select(db, query);
                    if (result.Count == 0)
                    {
                        return Ok(new List<object>());
                    }
                    return Ok(result);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred when retrieving questions.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to retrieve questions." });
            }
        }

        [HttpGet("survey/save-answers")]
        public IActionResult ExportSurveyToExcel([FromQuery] int surveyId)
        {
            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;

            using var db = dbManager.connect();

            var query = @$"
                SELECT q.question, a.answer_type,
                    a.traffic_light_answer, a.yes_no_answer,
                    a.scale_answer, a.text_answer
                FROM answers a
                JOIN questions q ON q.id = a.question_id
                WHERE a.survey_id = {surveyId}
                ORDER BY q.position;
            ";

            var result = dbManager.select(db, query);

            using var stream = new MemoryStream();
            using (var package = new ExcelPackage(stream))
            {
                var worksheet = package.Workbook.Worksheets.Add("Survey Answers");

                worksheet.Cells[1, 1].Value = "Fråga";
                worksheet.Cells[1, 2].Value = "Svarstyp";
                worksheet.Cells[1, 3].Value = "Svar";

                int row = 2;
                foreach (var r in result)
                {
                    string question = r["question"]?.ToString()     ?? "Unknown question";
                    string type     = r["answer_type"]?.ToString()  ?? "Unknown type";

                    string answer = type switch
                    {
                        "freetext"    => r["text_answer"]?.ToString()       ?? "",
                        "truefalse"   => ((bool?)r["yes_no_answer"]) == true ? "Yes" : "No",
                        "scale"       => r["scale_answer"]?.ToString()      ?? "",
                        "trafficlight"=> r["traffic_light_answer"]?.ToString() ?? "",
                        _             => "N/A"
                    };

                    worksheet.Cells[row, 1].Value = question;
                    worksheet.Cells[row, 2].Value = type;
                    worksheet.Cells[row, 3].Value = answer;
                    row+=2;
                }

                worksheet.Cells[1, 1, row - 1, 3].AutoFitColumns();
                worksheet.Row(1).Style.Font.Bold = true;

                package.Save();
            }

            stream.Position = 0;

            return File(
                stream.ToArray(),
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                $"survey_{surveyId}_answers.xlsx"
            );
        }

        [HttpPost("survey/submit-questions")]
        public async Task<IActionResult> SubmitAnswers([FromBody] SurveySubmission submission)
        {
            using (var db = dbManager.connect())
            {
                // Insert user answers into the database
                foreach (var answer in submission.Answers)
                {
                    string? query = answer.AnswerType switch
                    {
                        "truefalse" => @$"CALL answer_question({answer.QuestionId}, {submission.SurveyId}, '{answer.Answer}', NULL, NULL, NULL, '{answer.AnswerType}', '{submission.anonId}');",
                        "scale" => @$"CALL answer_question({answer.QuestionId}, {submission.SurveyId}, NULL, '{answer.Answer}', NULL, NULL, '{answer.AnswerType}', '{submission.anonId}');",
                        "freetext" => @$"CALL answer_question({answer.QuestionId}, {submission.SurveyId}, NULL, NULL, '{answer.Answer}', NULL, '{answer.AnswerType}', '{submission.anonId}');",
                        "trafficlight" => @$"CALL answer_question({answer.QuestionId}, {submission.SurveyId}, NULL, NULL, NULL, '{answer.Answer}', '{answer.AnswerType}', '{submission.anonId}');",
                        _ => null
                    };

                    if (query != null)
                        dbManager.insert(db, query);
                }

                // Fetch question texts for submitted QuestionIds
                if (!string.IsNullOrEmpty(submission.Email))
                {

                    var questionIds = string.Join(",", submission.Answers.Select(a => a.QuestionId));
                    var questionQuery = @$"SELECT id, question FROM questions WHERE id IN ({questionIds})";
                    var questionResults = dbManager.select(db, questionQuery);

                    // Create a dictionary mapping QuestionId to QuestionText
                    Dictionary<int, string> questionMap = new Dictionary<int, string>();
                    foreach (var row in questionResults)
                    {
                        int questionId = Convert.ToInt32(row["id"]);
                        string? questionText = row["question"].ToString();
                        questionMap[questionId] = questionText;
                    }

                    // Build the email content
                    var sb = new System.Text.StringBuilder();
                    sb.AppendLine("<h2>Tack för att du svarade på enkäten!</h2>");
                    sb.AppendLine("<table border='1' cellpadding='5'><tr><th>Fråga</th><th>Ditt svar</th></tr>");

                    foreach (var answer in submission.Answers)
                    {
                        string questionText = questionMap.ContainsKey(answer.QuestionId) ? questionMap[answer.QuestionId] : $"Fråga {answer.QuestionId}";

                        string? value = answer.AnswerType switch
                        {
                            "freetext" => answer.Answer,
                            "truefalse" => answer.Answer == "true" ? "Ja" : "Nej",
                            "scale" => answer.Answer,
                            "trafficlight" => answer.Answer,
                            _ => "N/A"
                        };

                        sb.AppendLine($"<tr><td>{questionText}</td><td>{value}</td></tr>");
                    }

                    sb.AppendLine("</table>");

                    // Send the email
                    var success = await _emailService.SendEmail(submission.Email, "Dina svar på enkäten", sb.ToString());

                    if (!success)
                        return StatusCode(500, new { message = "Failed to send email." });

                    return Ok(new { message = "Survey submitted and email sent!" });
                }
                return Ok(new { message = "Survey submitted!" });
            }
        }

        [HttpGet("survey/check-answers")]
        public IActionResult CheckSurveys([FromQuery] string? anonId)
        {
            using (var db = dbManager.connect())
            {
                var query = @$"SELECT EXISTS(SELECT * from answers where anon_id = '{anonId}');";
                var result = dbManager.select(db, query);

                bool exists = false;
                if (result.Count > 0)
                {
                    exists = Convert.ToBoolean(result[0]["exists"]);
                }

                return Ok(exists);
            }
        }



        [HttpPost("survey/{surveyId}/duplicate")]
        public IActionResult DuplicateSurvey(int surveyId)
        {
            // 1. Open connection & begin transaction
            using var db = dbManager.connect();
            using var tx = db.BeginTransaction();

            try
            {
                int newSurveyId;

                // 2. Clone the survey row, returning its new PK
                using (var cmd = db.CreateCommand())
                {
                    cmd.Transaction = tx;
                    cmd.CommandText = @"
                        INSERT INTO surveys (creator, title, description, created_at)
                        SELECT
                            creator,                         -- preserve the same owner
                            'KOPIA AV ' || title,             -- prefix title
                            description,
                            NOW()                            -- new timestamp
                        FROM surveys
                        WHERE id = @OldId
                        RETURNING id;                       -- very PostgreSQL
                    ";

                    var creatorQuery = "SELECT creator, email FROM surveys WHERE id = @OldId";
                    var surveyData = dbManager.select(db, creatorQuery);

                    var emailQuery = "SELECT email FROM accounts WHERE id = @OldId";
                    var emailData = dbManager.select(db, emailQuery);
                    var creatorEmail = emailData[0]["email"].ToString();
                
                    var creatorId = surveyData[0]["creator"];

                    var accessQuery = @$"SELECT grant_access_by_email({creatorId}, '{creatorEmail}');";
                    dbManager.select(db, accessQuery);

                    var pOld = cmd.CreateParameter();
                    pOld.ParameterName = "@OldId";
                    pOld.Value = surveyId;
                    cmd.Parameters.Add(pOld);

                    // ExecuteScalar returns the single 'id' value
                    newSurveyId = Convert.ToInt32(cmd.ExecuteScalar());
                }

                // 3. Bulk-copy questions, including required answer_type
                using (var cmd = db.CreateCommand())
                {
                    cmd.Transaction = tx;
                    cmd.CommandText = @"
                        INSERT INTO questions
                            (survey_id, question, answer_type, position)
                        SELECT
                            @NewSurveyId,
                            question,
                            answer_type,
                            position       -- position has a default, but we preserve it
                        FROM questions
                        WHERE survey_id = @OldId;
                    ";

                    var pNew = cmd.CreateParameter();
                    pNew.ParameterName = "@NewSurveyId";
                    pNew.Value = newSurveyId;
                    cmd.Parameters.Add(pNew);

                    var pOld2 = cmd.CreateParameter();
                    pOld2.ParameterName = "@OldId";
                    pOld2.Value = surveyId;
                    cmd.Parameters.Add(pOld2);

                    cmd.ExecuteNonQuery();
                }

                // 4. Commit all-or-nothing
                tx.Commit();

                // 5. Return the new survey ID for your frontend
                return Ok(new { newSurveyId });
            }
            catch (Exception ex)
            {
                // Roll back on error and return a 500
                tx.Rollback();
                return StatusCode(500, $"Could not duplicate survey: {ex.Message}");
            }
        }






        public string createToken()
        {
            byte[] tokenBytes = RandomNumberGenerator.GetBytes(32);
            return Convert.ToBase64String(tokenBytes);
        }
    }
}
