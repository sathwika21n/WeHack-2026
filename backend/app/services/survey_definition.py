from app.schemas.survey import SurveyOption, SurveyQuestion, SurveySchemaOut, SurveySection

SURVEY_VERSION = "2026.04.1"


def get_survey_schema() -> SurveySchemaOut:
    return SurveySchemaOut(
        version=SURVEY_VERSION,
        title="Endometriosis model check-in",
        description=(
            "This check-in collects the same structured features used by the model dataset. "
            "It is not a diagnosis. Share the summary with a qualified clinician if you choose."
        ),
        sections=[
            SurveySection(
                id="patient_details",
                title="Patient details",
                description="Basic details to personalize the visit summary.",
                questions=[
                    SurveyQuestion(
                        id="patient_name",
                        prompt="Patient name",
                        type="text_short",
                        required=True,
                        help_text="This appears on the summary for the visit.",
                    ),
                    SurveyQuestion(
                        id="patient_age",
                        prompt="Patient age",
                        type="text_short",
                        required=True,
                        help_text="Enter age in years. Model range: 18 to 50.",
                    ),
                    SurveyQuestion(
                        id="bmi",
                        prompt="Body mass index (BMI)",
                        type="text_short",
                        required=True,
                        help_text="Enter BMI between 15 and 40 if known.",
                    ),
                ],
            ),
            SurveySection(
                id="model_features",
                title="Model features",
                description="These questions match the structured CSV columns used to train the model.",
                questions=[
                    SurveyQuestion(
                        id="menstrual_irregularity",
                        prompt="Have you experienced menstrual irregularity?",
                        type="single_select",
                        required=True,
                        options=[
                            SurveyOption(id="0", label="No"),
                            SurveyOption(id="1", label="Yes"),
                        ],
                    ),
                    SurveyQuestion(
                        id="chronic_pain_level",
                        prompt="What is the chronic pain level? (0 = none, 10 = severe)",
                        type="scale_1_10",
                        required=True,
                    ),
                    SurveyQuestion(
                        id="hormone_level_abnormality",
                        prompt="Has a clinician ever told you that you have a hormone level abnormality?",
                        type="single_select",
                        required=True,
                        options=[
                            SurveyOption(id="0", label="No / not known"),
                            SurveyOption(id="1", label="Yes"),
                        ],
                    ),
                    SurveyQuestion(
                        id="infertility",
                        prompt="Have you experienced infertility?",
                        type="single_select",
                        required=True,
                        options=[
                            SurveyOption(id="0", label="No"),
                            SurveyOption(id="1", label="Yes"),
                        ],
                    ),
                ],
            ),
            SurveySection(
                id="visit_notes",
                title="Notes for the visit",
                questions=[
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
