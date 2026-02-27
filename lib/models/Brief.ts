import mongoose, { Schema, model, models } from "mongoose";

const BriefSchema = new Schema(
    {
            clientName:    { type: String, default: "" },
            clientEmail:   { type: String, default: "" },
            clientPhone:   { type: String, default: "" },
            companyName:   { type: String, default: "" },

            projectType:   { type: String, default: "" },
            projectName:   { type: String, default: "" },
            projectGoal:   { type: String, default: "" },
            targetAudience:{ type: String, default: "" },

            designStyle:       { type: String, default: "" },
            colorPreferences:  { type: String, default: "" },
            exampleSites:      { type: String, default: "" },
            contentReady:      { type: String, default: "" },

            cmsNeeded:     { type: String, default: "" },
            integrations:  { type: String, default: "" },
            languages:     { type: String, default: "" },

            budgetRange:   { type: String, default: "" },
            deadline:      { type: String, default: "" },
            priority:      { type: String, default: "" },

            competitors:          { type: String, default: "" },
            specialRequirements:  { type: String, default: "" },
            howFound:             { type: String, default: "" },

            status:     { type: String, default: "new" },
            adminNotes: { type: String, default: "" },
    },
    { timestamps: true }
);

const Brief = models.Brief || model("Brief", BriefSchema);
export default Brief;