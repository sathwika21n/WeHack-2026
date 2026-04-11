from app.schemas.survey import SurveyOption, SurveyQuestion, SurveySchemaOut, SurveySection

SURVEY_VERSION = "2026.04.1"


def get_survey_schema() -> SurveySchemaOut:
    return SurveySchemaOut(
        version=SURVEY_VERSION,
        title="Symptom & wellness check-in",
        description=(
            "This is a private check-in to help you organize what you are experiencing. "
            "It is not a diagnosis. Share the summary with a qualified clinician if you choose."
        ),
        sections=[
            SurveySection(
                id="cycle_pain",
                title="Cycle & pain",
                description="Rough guides only—everyone's experience differs.",
                questions=[
                    SurveyQuestion(
                        id="period_pain",
                        prompt="How would you describe period pain in the last 3 months?",
                        type="single_select",
                        required=True,
                        options=[
                            SurveyOption(id="mild", label="Mild / manageable"),
                            SurveyOption(id="moderate", label="Moderate, sometimes limits activities"),
                            SurveyOption(id="severe", label="Severe, often limits activities"),
                            SurveyOption(id="incapacitating", label="Incapacitating for a day or more"),
                        ],
                    ),
                    SurveyQuestion(
                        id="pain_outside_period",
                        prompt="Do you have pelvic pain on days you are not menstruating?",
                        type="single_select",
                        required=True,
                        options=[
                            SurveyOption(id="rarely", label="Rarely or never"),
                            SurveyOption(id="sometimes", label="Sometimes"),
                            SurveyOption(id="often", label="Often"),
                            SurveyOption(id="most_days", label="Most days"),
                        ],
                    ),
                    SurveyQuestion(
                        id="pain_intercourse",
                        prompt="Pain with intercourse or penetration?",
                        type="single_select",
                        required=False,
                        options=[
                            SurveyOption(id="na", label="Not applicable / prefer not to say"),
                            SurveyOption(id="none", label="None"),
                            SurveyOption(id="mild", label="Mild"),
                            SurveyOption(id="moderate_severe", label="Moderate or severe"),
                        ],
                    ),
                ],
            ),
            SurveySection(
                id="other_symptoms",
                title="Other symptoms",
                questions=[
                    SurveyQuestion(
                        id="gi_symptoms",
                        prompt="Bloating, nausea, or bowel changes around your cycle?",
                        type="single_select",
                        required=False,
                        options=[
                            SurveyOption(id="no", label="No"),
                            SurveyOption(id="mild", label="Mild"),
                            SurveyOption(id="noticeable", label="Noticeable"),
                            SurveyOption(id="severe", label="Severe"),
                        ],
                    ),
                    SurveyQuestion(
                        id="fatigue",
                        prompt="Fatigue related to your cycle (0 = none, 10 = severe)?",
                        type="scale_1_10",
                        required=False,
                    ),
                    SurveyQuestion(
                        id="notes",
                        prompt="Anything else you want noted for your clinician?",
                        type="text_short",
                        required=False,
                        help_text="Optional; stays in your summary.",
                    ),
                ],
            ),
        ],
    )
