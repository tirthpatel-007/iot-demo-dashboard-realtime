
async function sendWhatsAppAlert(employeeName, machineName) {
    try {
        const response = await fetch(
            "https://us-central1-pristine-nomad-264707.cloudfunctions.net/SendTemplateWhatsappV2",
            {
                method: "POST",
                headers: {  
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    FromMobileNo: "918141540404",
                    FBToken:
                        "EAAPcZCxtB3boBO5ANPAIGM8zOU5bJrTAZBb2BM5hZAzfZCgCo9tgPLZCwzaa6U6IAZBK8EU0f9rhdsChgoI6Fqr6vhH4INDFKu6ZCbbnSqVgZCZCFA93luOtUUyDj36YUJAcllHbNSatGlB4YI5CtqbhejCbR6L4WKxaZAkK4Glj8l5wsoGmuaWbQO9NfSfNh1nLc3f3K29Lg6yZCWC",
                    toMobileNo: "919687504804",
                    TemplateName: "machine_alert",
                    TemplateLanguage: "en",
                    TemplateMsgString:
                        "Machine Breakdown Alert\\n\\nHello 👋 {{1}},\\n\\n⚠ We detected that your machine {{2}} has stopped working.",
                    EmployeeName: employeeName,
                    Variables: [{ Variable: employeeName }, { Variable: machineName }],
                }),
            }
        );

        const result = await response.json();
        console.log("✅ WhatsApp Alert Sent:", result);
    } catch (error) {
        console.error("❌ Failed to send WhatsApp Alert:", error);
    }
}

// EXPORT
module.exports = {
    sendWhatsAppAlert
};
