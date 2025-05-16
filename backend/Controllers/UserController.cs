using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;
using backend.Models;
using backend.Services;
using backend.Utils;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using shortid;
using OfficeOpenXml;
using OfficeOpenXml.Table;


namespace backend.Controllers
{
    [Route("api/user")]
    public class UserController : Controller
    {
        DataAccessObject dbManager = new DataAccessObject();
        private string baseUrl = "http://localhost:5173";
        private readonly EmailService emailService;

        private readonly ILogger<UserController> _logger;

        public UserController(ILogger<UserController> logger, EmailService emailService)
        {
            _logger = logger;
            this.emailService = emailService;
        }

        //Get user
        [HttpGet("{id}")]
        public IActionResult GetUser(int id)
        {
            try
            {
                var db = dbManager.connect();
                var query = $"SELECT * FROM accounts where id = {id};";
                var result = dbManager.select(db, query);
                dbManager.close(db);

                if (result.Count == 0)
                {
                    return NotFound("User not found.");
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while fetching user data.");
                return StatusCode(500, "Failed to fetch user data.");
            }
        }

        //User info update
        [HttpPut("update-password")]
        public IActionResult UpdatePassword([FromBody] UpdateRequest updatePasswordRequest)
        {
            try
            {
                if (updatePasswordRequest.CurrentPassword == updatePasswordRequest.NewPassword)
                {
                    return BadRequest("New password must be different from the current password.");
                }

                using (var dbCheck = dbManager.connect())
                {
                    var passwordQuery = $"SELECT password FROM accounts WHERE password = crypt('{updatePasswordRequest.CurrentPassword}', password);";
                    var passwordResult = dbManager.select(dbCheck, passwordQuery);
                    if (passwordResult.Count == 0)
                    {
                        return Unauthorized("Invalid password.");
                    }
                }

                using (var dbUpdate = dbManager.connect())
                {
                    var query = $"UPDATE accounts SET password = crypt('{updatePasswordRequest.NewPassword}', gen_salt('bf')) WHERE id = {updatePasswordRequest.UserId};";

                    int affectedRows = dbManager.update(dbUpdate, query);
                    dbManager.close(dbUpdate);

                    if (affectedRows == 0)
                    {
                        return NotFound("User not found.");
                    }
                }

                _logger.LogInformation($"Password updated for user with ID {updatePasswordRequest.UserId}.");
                return Ok(new { message = "Password updated successfully." });
            }
            catch (NullReferenceException ex)
            {
                _logger.LogError(ex, "An error occurred while updating user password.");
                return StatusCode(StatusCodes.Status400BadRequest, "Failed to update password; missing arguments.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while updating user password.");
                return StatusCode(StatusCodes.Status500InternalServerError, "Failed to update user password.");
            }
        }

        [HttpPut("update-first-name")]
        public IActionResult UpdateFirstName([FromBody] UpdateRequest updateNameRequest)
        {
            try
            {
                var db = dbManager.connect();
                var query = $"UPDATE accounts SET firstname = '{updateNameRequest.NewFirstName}' WHERE id = {updateNameRequest.UserId};";

                int affectedRows = dbManager.update(db, query);
                dbManager.close(db);

                if (affectedRows == 0)
                {
                    return NotFound("User not found.");
                }

                _logger.LogInformation($"User with ID {updateNameRequest.UserId} updated name to {updateNameRequest.NewFirstName}.");
                return Ok("Name updated successfully.");
            }
            catch (NullReferenceException ex)
            {
                _logger.LogError(ex, "An error occurred while updating user name.");
                return StatusCode(StatusCodes.Status400BadRequest, "Failed to register user; database error.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while updating user name.");
                return StatusCode(StatusCodes.Status500InternalServerError, "Failed to update user name.");
            }
        }

        [HttpPut("update-last-name")]
        public IActionResult UpdateLastName([FromBody] UpdateRequest updateNameRequest)
        {
            try
            {
                var db = dbManager.connect();
                var query = $"UPDATE accounts SET lastname = '{updateNameRequest.NewLastName}' WHERE id = {updateNameRequest.UserId};";

                int affectedRows = dbManager.update(db, query);
                dbManager.close(db);

                if (affectedRows == 0)
                {
                    return NotFound("User not found.");
                }

                _logger.LogInformation($"User with ID {updateNameRequest.UserId} updated name to {updateNameRequest.NewLastName}.");
                return Ok("Name updated successfully.");
            }
            catch (NullReferenceException ex)
            {
                _logger.LogError(ex, "An error occurred while updating user name.");
                return StatusCode(StatusCodes.Status400BadRequest, "Failed to register user; database error.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while updating user name.");
                return StatusCode(StatusCodes.Status500InternalServerError, "Failed to update user name.");
            }
        }

        //Survey and question CRUD
        [HttpPost("survey/create-survey")]
        public IActionResult CreateSurvey([FromBody] SurveyModel surveyModel)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"CALL create_survey('{surveyModel.SurveyCreator}', '{surveyModel.SurveyName}', '{surveyModel.SurveyDescription}');";
                    dbManager.insert(db, query);

                    var surveyIdQuery = @$"SELECT id FROM surveys WHERE title = '{surveyModel.SurveyName}';";
                    var surveyData = dbManager.select(db, surveyIdQuery);

                    var accessQuery = @$"INSERT INTO answer_access (survey_id, account_id) VALUES ({surveyData[0]["id"]}, {surveyModel.SurveyCreator});";
                    dbManager.insert(db, accessQuery);

                    _logger.LogInformation($"Survey {surveyModel.SurveyName} created successfully.");

                    return Ok(new
                    {
                        message = "Survey created successfully.",
                        surveyId = surveyData[0]["id"]
                    });

                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred when creating survey.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to create survey." });
            }

        }

        [HttpPut("survey/edit-survey")]
        public IActionResult EditSurveyById([FromBody] SurveyModel surveyEditModel)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"UPDATE surveys SET title = '{surveyEditModel.SurveyName}', description = '{surveyEditModel.SurveyDescription}' WHERE id = {surveyEditModel.SurveyId};";
                    int affectedRows = dbManager.update(db, query);
                    dbManager.close(db);

                    if (affectedRows == 0)
                    {
                        return NotFound("Survey not found.");
                    }

                    _logger.LogInformation($"Survey with ID {surveyEditModel.SurveyId} updated successfully.");
                    return Ok(new { message = "Survey updated successfully." });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while updating survey.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to update survey." });
            }
        }

        [HttpDelete("survey/delete-survey")]
        public IActionResult DeleteSurveyById([FromQuery] SurveyModel surveyModel)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"DELETE FROM answers WHERE survey_id = '{surveyModel.SurveyId}';";
                    dbManager.delete(db, query);

                    query = @$"DELETE FROM questions WHERE survey_id = '{surveyModel.SurveyId}';";
                    dbManager.delete(db, query);

                    query = @$"DELETE FROM answer_access WHERE survey_id = '{surveyModel.SurveyId}';";
                    dbManager.delete(db, query);

                    query = @$"DELETE FROM surveys WHERE id = '{surveyModel.SurveyId}';";
                    int affectedRows = dbManager.delete(db, query);
                    dbManager.close(db);

                    if (affectedRows == 0)
                    {
                        return NotFound(new { message = "Survey not found." });
                    }

                    _logger.LogInformation($"Survey with ID {surveyModel.SurveyId} deleted successfully.");
                    return Ok(new { message = "Survey deleted successfully." });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while deleting survey.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to delete survey." });
            }
        }

        [HttpGet("survey/check-owner")]
        public IActionResult CheckOwner([FromQuery] int userId, int surveyId)
        {
            using(var db = dbManager.connect())
            {
                var query = @$"SELECT check_owner({userId}, {surveyId});";
                var result = dbManager.select(db, query);

                if (result.Count > 0 && result[0].Values.First() is bool isOwner)
                {
                    System.Console.WriteLine("Result.count = " + result.Count);
                    return Ok(new { isOwner });
                }
                return Ok(new { isOwner = false });
            }
        }

        [HttpPost("survey/add-question")]
        public IActionResult AddQuestion([FromBody] QuestionModel questionCreationModel)
        {
            var db = dbManager.connect();
            var query = @$"CALL add_question('{questionCreationModel.SurveyId}', '{questionCreationModel.QuestionText}','{questionCreationModel.Position}', '{questionCreationModel.AnswerType}');";
            if (dbManager.insert(db, query))
            {
                _logger.LogInformation($"Question added successfully.");
            }
            else
            {
                return StatusCode(StatusCodes.Status400BadRequest, "Failed to add question; database error.");
            }
            dbManager.close(db);

            return Ok(new { message = "Question added successfully." });
        }

        [HttpPut("survey/edit-question")]
        public IActionResult EditQuestion([FromBody] QuestionModel questionEditModel)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"UPDATE questions SET question = '{questionEditModel.QuestionText}' WHERE id = {questionEditModel.QuestionId};";
                    int affectedRows = dbManager.update(db, query);
                    dbManager.close(db);

                    if (affectedRows == 0)
                    {
                        return NotFound(new { message = "Question not found." });
                    }

                    _logger.LogInformation($"Question with ID {questionEditModel.QuestionId} updated successfully.");
                    return Ok(new { message = "Question updated successfully." });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred when updating question.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to update question." });
            }
        }

        [HttpDelete("survey/delete-question")]
        public IActionResult DeleteQuestion([FromQuery] int questionId)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"DELETE FROM questions WHERE id = '{questionId}';";
                    if (dbManager.delete(db, query) > 0)
                    {
                        _logger.LogInformation($"Question deleted successfully.");
                        return Ok(new { message = "Question deleted successfully." });
                    }
                    else
                    {
                        return StatusCode(StatusCodes.Status400BadRequest, new { message = "Failed to delete question; database error." });
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred when deleting question.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to delete question." });
            }
        }


        [HttpGet("survey/get-survey-information")]
        public IActionResult GetSurveyInformation([FromQuery] int surveyId)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$" SELECT id, title, description, created_at FROM surveys WHERE id = {surveyId}";
                    var result = dbManager.select(db, query);
                    if (result.Count == 0)
                    {
                        return NotFound(new { message = "Survey not found." });
                    }
                    return Ok(result[0]);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred when retrieving survey information.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to retrieve survey information." });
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

        [HttpGet("survey/get-surveys")]
        public IActionResult GetSurveys([FromQuery] int userId)
        {
            try
            {
                if (!Request.Headers.TryGetValue("Authorization", out var token))
                {
                    return Unauthorized("Token is missing.");
                }

                if (!CheckToken(userId, token))
                {
                    return Unauthorized("Invalid token.");
                }

                using (var db = dbManager.connect())
                {
                    var query = @$"SELECT * FROM get_user_surveys({userId});";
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
                _logger.LogError(ex, "An error occurred when retrieving surveys.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to retrieve surveys." });
            }
        }

        [HttpGet("survey/get-survey-access")]
        public IActionResult GetSurveyAccess([FromQuery] int userId)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"SELECT
                            aa.survey_id,
                            s.title,
                            s.description,
                            s.created_at,
                            CONCAT(a.firstname, ' ', a.lastname) AS creator_name
                        FROM
                            answer_access AS aa
                        JOIN
                            surveys AS s ON aa.survey_id = s.id
                        JOIN
                            accounts AS a ON s.creator = a.id
                        WHERE
                            aa.account_id = {userId}
                            AND aa.account_id != s.creator;";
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
                _logger.LogError(ex, "An error occurred when retrieving survey access.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to retrieve survey access." });
            }
        }

        [HttpPut("survey/update-question-position")]
        public IActionResult UpdateQuestionPosition([FromBody] QuestionModel updateQuestionPositionModel)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"SELECT update_question_position({updateQuestionPositionModel.SurveyId}, {updateQuestionPositionModel.QuestionId}, {updateQuestionPositionModel.Position});";

                    dbManager.insert(db, query);
                    dbManager.close(db);

                    _logger.LogInformation($"Question with ID {updateQuestionPositionModel.QuestionId} updated successfully.");
                    return Ok(new { message = "Question updated successfully." });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred when updating question position.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to update question position." });
            }
        }

        [HttpGet("survey/get-survey-answers")]
        public IActionResult GetSurveyAnswers([FromQuery] int surveyId, int userId)
        {
            try
            {

                if (!CheckAccess(userId, surveyId))
                {
                    return StatusCode(StatusCodes.Status401Unauthorized, new { message = "You do not have access to this survey." });
                }

                using (var db = dbManager.connect())
                {
                    var query = @$"SELECT * FROM answers WHERE survey_id = '{surveyId}';";
                    var result = dbManager.select(db, query);
                    if (result.Count == 0)
                    {
                        return Ok(new List<object>());
                    }
                    return Ok(result);
                }
            }
            catch
            {
                _logger.LogError("An error occurred when retrieving survey answers.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to retrieve survey answers." });
            }
        }

        [HttpGet("survey/get-participants")]
        public IActionResult GetParticipants([FromQuery] int surveyId)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"SELECT COUNT(DISTINCT anon_id) FROM answers where survey_id = {surveyId};";
                    var result = dbManager.select(db, query);
                    int participants = Convert.ToInt32(result[0]["count"]);

                    return Ok(result[0]["count"]);
                }
            }
            catch
            {
                _logger.LogError("An error occurred when retrieving survey participants.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to retrieve survey participants." });
            }
        }

        [HttpPut("survey/send-result")]
        public async Task<IActionResult> SendResult([FromBody] SurveySenderModel accessModel)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    for (int i = 0; i < accessModel.Emails.Length; i++)
                    {

                        var accessQuery = @$"SELECT grant_access_by_email({accessModel.SurveyId}, '{accessModel.Emails[i]}');";
                        dbManager.insert(db, accessQuery);

                        var emailBody = @$"
                        <p>Hej!<br>Du har fått tillgång till svaren för enkäten '{accessModel.SurveyTitle}'.<br>
                        Klicka på länken nedan för att komma till enkätens svar.<br>
                        <a href=""{baseUrl}/result/{accessModel.SurveyId}/{accessModel.SurveyTitle}"">Enkätens svar</a>
                        </p>";
                        var emailSent = await emailService.SendEmail(accessModel.Emails[i].ToLower(), $"Enkätens svar: {accessModel.SurveyTitle}", emailBody);
                        if (!emailSent)
                        {
                            _logger.LogError("Failed to send email.");
                            return StatusCode(500, new { message = "Failed to send email." });
                        }
                    }
                }
                return Ok(new { message = "Survey result sent successfully!" });
            }
            catch
            {
                _logger.LogError("An error occurred when sending survey result.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to send survey result." });
            }

        }

        [HttpPut("survey/send-survey")]
        public async Task<IActionResult> SendSurvey([FromBody] SurveySenderModel senderModel)
        {
            for (int i = 0; i < senderModel?.Emails?.Length; i++)
            {
                string? anon_id = ShortId.Generate();
                string encodedTitle = Uri.EscapeDataString(senderModel.SurveyTitle);
                string? surveyUrl = $"{baseUrl}/survey/{senderModel.SurveyId}/{encodedTitle}/{anon_id}";
                string? emailBody = @$"
                <p>Hej!<br>Du har ett formulär att svara på. Klicka på länken nedan för att komma till formuläret.<br>
                <a href=""{surveyUrl}"">{senderModel.SurveyTitle}</a>
                </p>";

                var emailSent = await emailService.SendEmail(senderModel.Emails[i].ToLower(), $"Formulär att svara på: {senderModel.SurveyTitle}", emailBody);
                if (!emailSent)
                {
                    _logger.LogError("Failed to send email.");
                    return StatusCode(500, new { message = "Failed to send email." });
                }
            }
            return Ok(new { message = "Survey sent successfully!" });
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

                    var creatorQuery = $@"SELECT creator FROM surveys WHERE id = {newSurveyId};";
                    var creatorResult = dbManager.select(db, creatorQuery);
                    var creatorId = creatorResult[0]["creator"];

                    var emailQuery = $@"SELECT email FROM accounts WHERE id = {creatorId};";
                    var emailResult = dbManager.select(db, emailQuery);
                    var email = emailResult[0]["email"];

                    var accessQuery = $@"SELECT grant_access_by_email({newSurveyId}, '{email}');";
                    dbManager.select(db, accessQuery);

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

        [HttpPut("survey/create-from-template")]
        public IActionResult CreateSurveyFromTemplate([FromBody] SurveyTemplateModel surveyTemplate)
        {
            if (surveyTemplate.Questions == null ||
                surveyTemplate.Questions.Count == 0 ||
                    surveyTemplate.SurveyCreator < 0 ||
                        surveyTemplate.SurveyName == null ||
                            surveyTemplate.SurveyDescription == null)
            {
                _logger.LogError("Survey template is missing required fields.");
                return BadRequest(new { message = "Survey template is missing required fields." });
            }
            try
            {
                using (var db = dbManager.connect())
                {
                    var query = @$"CALL create_survey('{surveyTemplate.SurveyCreator}', '{surveyTemplate.SurveyName}', '{surveyTemplate.SurveyDescription}');";
                    dbManager.insert(db, query);

                    var surveyIdQuery = @$"SELECT id FROM surveys WHERE title = '{surveyTemplate.SurveyName}' ORDER BY created_at DESC LIMIT 1;";
                    var surveyData = dbManager.select(db, surveyIdQuery);

                    int position = 1;
                    foreach (var question in surveyTemplate.Questions)
                    {
                        var questionQuery = @$"CALL add_question('{surveyData[0]["id"]}', '{question.QuestionText}', {position}, '{question.AnswerType}');";
                        dbManager.insert(db, questionQuery);
                        position++;
                    }

                    var accessQuery = @$"INSERT INTO answer_access (survey_id, account_id) VALUES ({surveyData[0]["id"]}, {surveyTemplate.SurveyCreator});";
                    dbManager.insert(db, accessQuery);

                    _logger.LogInformation($"Survey {surveyTemplate.SurveyName} created successfully from template.");

                    return Ok(new
                    {
                        message = "Survey created successfully from template.",
                        surveyId = surveyData[0]["id"]
                    });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred when creating survey from template.");
                return StatusCode(StatusCodes.Status500InternalServerError, new { message = "Failed to create survey from template." });
            }
        }

        [HttpGet("survey/get-survey-template/{template}")]
        public IActionResult GetSurveyTemplate(string template)
        {
            try
            {
                // Define the path to the Templates folder
                var folder = Path.Combine(Directory.GetCurrentDirectory(), "Templates");

                // Construct the full path to the requested template file
                var filePath = Path.Combine(folder, $"{template}.json");

                // Check if the file exists
                if (!System.IO.File.Exists(filePath))
                {
                    return NotFound(new { message = "Template not found." });
                }

                // Return the file as content
                var content = System.IO.File.ReadAllBytes(filePath);
                return File(content, "application/json", $"{template}.json");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while retrieving the survey template.");
                return StatusCode(500, new { message = "Failed to retrieve survey template." });
            }
        }

        [HttpPut("survey/delete-survey-template/{template}")]
        public IActionResult DeleteSurveyTemplate(string template)
        {
            try
            {
                // Define the path to the Templates folder
                var folder = Path.Combine(Directory.GetCurrentDirectory(), "Templates");

                // Construct the full path to the requested template file
                var filePath = Path.Combine(folder, $"{template}.json");

                // Check if the file exists
                if (!System.IO.File.Exists(filePath))
                {
                    return NotFound(new { message = "Template not found." });
                }

                // Delete the file
                System.IO.File.Delete(filePath);

                return Ok(new { message = "Template deleted successfully." });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while deleting the survey template.");
                return StatusCode(500, new { message = "Failed to delete survey template." });
            }
        }

        [HttpGet("survey/get-all-templates")]
        public IActionResult GetAllTemplates()
        {
            try
            {
                // Define the path to the Templates folder
                var folder = Path.Combine(Directory.GetCurrentDirectory(), "Templates");

                // Check if the folder exists
                if (!Directory.Exists(folder))
                {
                    return NotFound(new { message = "Templates folder not found." });
                }

                // Get all files in the Templates folder
                var files = Directory.GetFiles(folder, "*.json");

                // Create a dictionary to store file names and their SurveyName values
                var templates = new Dictionary<string, string>();

                foreach (var file in files)
                {
                    // Read the content of the file
                    var content = System.IO.File.ReadAllText(file);

                    // Parse the JSON content
                    var jsonData = System.Text.Json.JsonDocument.Parse(content);

                    // Extract the SurveyName property
                    if (jsonData.RootElement.TryGetProperty("SurveyName", out var surveyName))
                    {
                        // Add the file name (without extension) and SurveyName to the dictionary
                        templates[Path.GetFileNameWithoutExtension(file)] = surveyName.GetString();
                    }
                }

                return Ok(templates);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while retrieving the list of templates.");
                return StatusCode(500, new { message = "Failed to retrieve templates." });
            }
        }

        [HttpGet("survey/save-survey-as-template")]
        public IActionResult SaveSurveyAsTemplate([FromQuery] int surveyId)
        {
            try
            {
                using (var db = dbManager.connect())
                {
                    // Query the survey details
                    var surveyQuery = @$"SELECT id, title, description, creator FROM surveys WHERE id = {surveyId};";
                    var surveyResult = dbManager.select(db, surveyQuery);
                    if (surveyResult.Count == 0)
                    {
                        return NotFound(new { message = "Survey not found." });
                    }

                    // Query the questions for the survey
                    var questionsQuery = @$"SELECT question AS QuestionText, answer_type AS AnswerType FROM questions WHERE survey_id = {surveyId};";
                    var questionsResult = dbManager.select(db, questionsQuery);

                    // Map the results to the JSON structure
                    var surveyData = new
                    {
                        SurveyName = surveyResult[0]["title"]?.ToString(),
                        SurveyDescription = surveyResult[0]["description"]?.ToString(),
                        Questions = questionsResult.Select(row => new
                        {
                            QuestionText = row["questiontext"]?.ToString(),
                            AnswerType = row["answertype"]?.ToString()
                        }).ToList()
                    };

                    // Sanitize the survey title for the file name
                    string surveyTitle = surveyResult[0]["title"]?.ToString() ?? "untitled";
                    surveyTitle = SanitizeFileName(surveyTitle);

                    // Define the path to the Templates folder
                    var folder = Path.Combine(Directory.GetCurrentDirectory(), "Templates");

                    // Create the Templates folder if it doesn't exist
                    if (!Directory.Exists(folder))
                    {
                        Directory.CreateDirectory(folder);
                    }

                    // Create the file name
                    string fileName = $"{surveyTitle}.json";
                    string filePath = Path.Combine(folder, fileName);

                    // Serialize the survey data to JSON and write it to the file
                    var json = System.Text.Json.JsonSerializer.Serialize(
                        surveyData,
                        new System.Text.Json.JsonSerializerOptions
                        {
                            WriteIndented = true,
                            Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
                        }
                    );
                    System.IO.File.WriteAllText(filePath, json);

                    return Ok(new { message = "Survey saved as template successfully.", fileName });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred while saving the survey as a template.");
                return StatusCode(500, new { message = "Failed to save survey as template." });
            }
        }

        private string SanitizeFileName(string input)
        {
            // Remove special characters
            var invalidChars = Path.GetInvalidFileNameChars();
            string sanitized = new string(input.Where(c => !invalidChars.Contains(c)).ToArray());

            // Replace å, ä, ö with empty strings
            sanitized = sanitized.Replace("å", "a")
                                .Replace("ä", "a")
                                .Replace("ö", "o");

            // Replace spaces with underscores and convert to lowercase
            return sanitized.Replace(" ", "_").ToLower();
        }

        public bool CheckAccess(int userId, int surveyId)
        {
            System.Console.WriteLine($"Checking access for user {userId} to survey {surveyId}");
            bool viewerOk = false;
            using (var db = dbManager.connect())
            {
                var query = @$"SELECT check_access({surveyId}, {userId}) AS is_valid;"; // valid user or if its admin
                var result = dbManager.select(db, query);

                if (result.Count > 0)
                    viewerOk = Convert.ToBoolean(result[0]["is_valid"]);
            }
            return viewerOk;
        }

        public bool CheckToken(int userId, string? token)
        {
            /* Compares if the hashed token is equal to the unhashed token in database */
            bool tokenOk = false;
            using (var db = dbManager.connect())
            {
                var query = @$"SELECT check_token({userId}, '{token}') AS is_valid;";
                var result = dbManager.select(db, query);

                if (result.Count > 0)
                    tokenOk = Convert.ToBoolean(result[0]["is_valid"]);
            }
            return tokenOk;
        }
    }
}