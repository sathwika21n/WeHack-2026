from app.schemas.survey import SurveyOption, SurveyQuestion, SurveySchemaOut, SurveySection

SURVEY_VERSION = "2026.04.3"


def get_survey_schema() -> SurveySchemaOut:
    return SurveySchemaOut(
        version=SURVEY_VERSION,
        title="Endometriosis check-in",
        description=(
            "This check-in collects the structured inputs used by the screening model: Age, "
            "Menstrual Irregularity, Chronic Pain Level, Hormone Level Abnormality, "
            "Infertility, and BMI. It is not a diagnosis."
        ),
        sections=[
            SurveySection(
                id="patient_details",
                title="Visit details",
                description="A name helps personalize the summary. The numeric fields below are used in the screening flow.",
                questions=[
                    SurveyQuestion(
                        id="patient_name",
                        prompt="Patient name",
                        type="text_short",
                        required=False,
                        help_text="This appears on the summary for the visit.",
                    ),
                    SurveyQuestion(
                        id="patient_age",
                        prompt="Age",
                        type="number",
                        required=True,
                        help_text="Enter a whole number between 18 and 50.",
                    ),
                    SurveyQuestion(
                        id="bmi",
                        prompt="Body mass index (BMI)",
                        type="number",
                        required=True,
                        help_text="Enter a value between 15 and 40 if known.",
                    ),
                ],
            ),
            SurveySection(
                id="model_features",
                title="Model features",
                description="These questions are used to generate the screening-style model inputs.",
                questions=[
                    SurveyQuestion(
                        id="menstrual_irregularity",
                        prompt="Menstrual irregularity",
                        type="single_select",
                        required=True,
                        help_text="Select whether menstrual irregularity applies to you.",
                        options=[
                            SurveyOption(id="0", label="No"),
                            SurveyOption(id="1", label="Yes"),
                        ],
                    ),
                    SurveyQuestion(
                        id="chronic_pain_level",
                        prompt="Chronic pain level",
                        type="scale_1_10",
                        required=True,
                        help_text="Use 0 for none and 10 for severe.",
                    ),
                    SurveyQuestion(
                        id="hormone_level_abnormality",
                        prompt="Hormone level abnormality",
                        type="single_select",
                        required=True,
                        help_text="Choose the option that best reflects your history.",
                        options=[
                            SurveyOption(id="0", label="No / not known"),
                            SurveyOption(id="1", label="Yes"),
                        ],
                    ),
                    SurveyQuestion(
                        id="infertility",
                        prompt="Infertility history",
                        type="single_select",
                        required=True,
                        help_text="Choose the option that best reflects your history.",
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
                description="Optional context for the visit summary that is not part of the model inputs.",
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
