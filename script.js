// ======================================================
// PREDICTIVECARE
// HEALTH RISK ANALYSIS
// ======================================================


// ================= LOCAL STORAGE =================

const historyKey = "predictiveCareHistory";


function getHistory() {

    return JSON.parse(
        localStorage.getItem(historyKey) || "[]"
    );

}


function saveHistory(history) {

    localStorage.setItem(
        historyKey,
        JSON.stringify(history)
    );

}


// ================= RISK CALCULATION =================

function calculateRisk(data) {

    let score = 0;

    let factors = [];

    let recommendations = [];


    // ================= AGE =================

    if (data.age >= 60) {

        score += 8;

        factors.push(
            "Age is 60 or above."
        );

    }

    else if (data.age >= 45) {

        score += 4;

        factors.push(
            "Age is 45 or above."
        );

    }


    // ================= BLOOD PRESSURE =================

    if (
        data.systolic >= 140 ||
        data.diastolic >= 90
    ) {

        score += 25;

        factors.push(
            "Blood-pressure values are elevated."
        );

        recommendations.push(
            "Consider discussing repeated elevated readings with a healthcare professional."
        );

    }

    else if (
        data.systolic >= 130 ||
        data.diastolic >= 80
    ) {

        score += 12;

        factors.push(
            "Blood-pressure values are above the preferred prototype range."
        );

    }


    // ================= HEART RATE =================

    if (
        data.heartRate > 100 ||
        data.heartRate < 50
    ) {

        score += 12;

        factors.push(
            "Resting heart rate is outside the prototype reference range."
        );

        recommendations.push(
            "If this is unusual for you or accompanied by symptoms, seek professional medical advice."
        );

    }


    // ================= SLEEP =================

    if (data.sleep < 6) {

        score += 15;

        factors.push(
            "Average sleep is below 6 hours."
        );

        recommendations.push(
            "Try to maintain a consistent and adequate sleep schedule."
        );

    }

    else if (data.sleep < 7) {

        score += 7;

        factors.push(
            "Average sleep is below 7 hours."
        );

    }


    // ================= ACTIVITY =================

    if (data.steps < 4000) {

        score += 12;

        factors.push(
            "Daily physical activity is relatively low."
        );

        recommendations.push(
            "Gradually increase daily physical activity if appropriate for you."
        );

    }

    else if (data.steps < 6000) {

        score += 5;

        factors.push(
            "Daily activity is below the prototype target."
        );

    }


    // ================= STRESS =================

    if (data.stress >= 8) {

        score += 12;

        factors.push(
            "Reported stress level is high."
        );

        recommendations.push(
            "Use healthy stress-management techniques and seek support if stress becomes difficult to manage."
        );

    }

    else if (data.stress >= 6) {

        score += 6;

        factors.push(
            "Reported stress level is moderately high."
        );

    }


    // ================= WATER =================

    if (data.water < 1.5) {

        score += 5;

        factors.push(
            "Reported water intake is relatively low."
        );

        recommendations.push(
            "Maintain regular fluid intake according to your personal needs and medical advice."
        );

    }


    // ================= SMOKING =================

    if (data.smoking === "yes") {

        score += 12;

        factors.push(
            "Smoking was reported."
        );

        recommendations.push(
            "Consider speaking with a healthcare professional about smoking cessation support."
        );

    }


    // ================= ALCOHOL =================

    if (data.alcohol === "yes") {

        score += 5;

        factors.push(
            "Frequent alcohol use was reported."
        );

    }


    // ================= SYMPTOMS =================

    const symptomWeights = {

        fatigue: 5,

        breathlessness: 12,

        dizziness: 8,

        headache: 5,

        sleep: 4,

        palpitations: 10

    };


    const symptomNames = {

        fatigue: "unusual fatigue",

        breathlessness: "breathlessness",

        dizziness: "dizziness",

        headache: "frequent headache",

        sleep: "sleep disturbance",

        palpitations: "palpitations"

    };


    data.symptoms.forEach(function(symptom) {

        score += symptomWeights[symptom] || 0;

        factors.push(
            "Reported symptom: " +
            symptomNames[symptom] +
            "."
        );

    });


    // ================= SERIOUS SYMPTOM WARNING =================

    if (
        data.symptoms.includes("breathlessness") ||
        data.symptoms.includes("palpitations")
    ) {

        recommendations.push(
            "If symptoms are severe, sudden or worsening, seek appropriate urgent medical care."
        );

    }


    // ================= DEFAULT =================

    if (factors.length === 0) {

        factors.push(
            "No major rule-based risk factors were identified from the entered information."
        );

    }


    if (recommendations.length === 0) {

        recommendations.push(
            "Continue healthy routines and keep tracking your health information over time."
        );

        recommendations.push(
            "Repeat the assessment periodically to observe changes rather than relying on one result."
        );

    }


    // ================= LIMIT SCORE =================

    score = Math.min(100, score);


    // ================= RISK LEVEL =================

    let level = "Low";


    if (score >= 60) {

        level = "High";

    }

    else if (score >= 30) {

        level = "Moderate";

    }


    return {

        score: score,

        level: level,

        factors: factors,

        recommendations: recommendations

    };

}


// ================= DISPLAY RESULT =================

function displayResult(result) {

    document
        .getElementById("result")
        .classList.remove("hidden");


    document.getElementById("score")
        .textContent = result.score;


    document.getElementById("riskLevel")
        .textContent =
        result.level + " Pattern Score";


    const messages = {

        Low:
        "The entered information produced a lower prototype risk-pattern score.",

        Moderate:
        "The entered information produced a moderate prototype risk-pattern score. Review the contributing factors.",

        High:
        "The entered information produced a higher prototype risk-pattern score. Consider professional medical advice, especially if symptoms are concerning."

    };


    document.getElementById("riskMessage")
        .textContent =
        messages[result.level];


    // ================= FACTORS =================

    document.getElementById("factors")
        .innerHTML =
        result.factors
        .map(function(factor) {

            return "<li>" +
                   factor +
                   "</li>";

        })
        .join("");


    // ================= RECOMMENDATIONS =================

    document.getElementById("recommendations")
        .innerHTML =
        result.recommendations
        .map(function(item) {

            return "<li>" +
                   item +
                   "</li>";

        })
        .join("");


    document
        .getElementById("result")
        .scrollIntoView({

            behavior: "smooth"

        });

}


// ================= DASHBOARD =================

function renderHistory() {

    const history = getHistory();


    document.getElementById("totalChecks")
        .textContent =
        history.length;


    if (history.length === 0) {

        document.getElementById("latestScore")
            .textContent = "-";


        document.getElementById("averageScore")
            .textContent = "-";


        document.getElementById("latestSleep")
            .textContent = "-";


        document.getElementById("historyBody")
            .innerHTML =
            `
            <tr>
                <td colspan="6">
                    No assessments yet.
                    Complete the Health Check above.
                </td>
            </tr>
            `;

        return;

    }


    // ================= LATEST SCORE =================

    document.getElementById("latestScore")
        .textContent =
        history[0].score;


    // ================= AVERAGE =================

    const totalScore =
        history.reduce(
            function(total, item) {

                return total + item.score;

            },
            0
        );


    const average =
        Math.round(
            totalScore / history.length
        );


    document.getElementById("averageScore")
        .textContent =
        average;


    // ================= SLEEP =================

    document.getElementById("latestSleep")
        .textContent =
        history[0].sleep + " h";


    // ================= TABLE =================

    document.getElementById("historyBody")
        .innerHTML =

        history
        .map(function(item) {

            return `
                <tr>

                    <td>${item.date}</td>

                    <td>${item.name}</td>

                    <td>${item.score}/100</td>

                    <td>${item.level}</td>

                    <td>${item.sleep} h</td>

                    <td>${item.steps}</td>

                </tr>
            `;

        })
        .join("");

}


// ================= FORM =================

document
    .getElementById("healthForm")
    .addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            // ================= GET SYMPTOMS =================

            const symptoms = [

                ...document
                .querySelectorAll(
                    'input[name="symptom"]:checked'
                )

            ]
            .map(function(item) {

                return item.value;

            });


            // ================= GET DATA =================

            const data = {

                name:
                document
                .getElementById("name")
                .value
                .trim(),


                age:
                Number(
                    document
                    .getElementById("age")
                    .value
                ),


                heartRate:
                Number(
                    document
                    .getElementById("heartRate")
                    .value
                ),


                systolic:
                Number(
                    document
                    .getElementById("systolic")
                    .value
                ),


                diastolic:
                Number(
                    document
                    .getElementById("diastolic")
                    .value
                ),


                sleep:
                Number(
                    document
                    .getElementById("sleep")
                    .value
                ),


                steps:
                Number(
                    document
                    .getElementById("steps")
                    .value
                ),


                stress:
                Number(
                    document
                    .getElementById("stress")
                    .value
                ),


                water:
                Number(
                    document
                    .getElementById("water")
                    .value
                ),


                smoking:
                document
                .getElementById("smoking")
                .value,


                alcohol:
                document
                .getElementById("alcohol")
                .value,


                symptoms: symptoms

            };


            // ================= CALCULATE =================

            const result =
                calculateRisk(data);


            // ================= SAVE =================

            const history =
                getHistory();


            history.unshift({

                date:
                new Date()
                .toLocaleString(),

                name:
                data.name,

                score:
                result.score,

                level:
                result.level,

                sleep:
                data.sleep,

                steps:
                data.steps

            });


            // Save maximum 20 assessments

            saveHistory(
                history.slice(0, 20)
            );


            // ================= SHOW RESULT =================

            displayResult(result);


            // ================= UPDATE DASHBOARD =================

            renderHistory();

        }
    );


// ================= CLEAR HISTORY =================

document
    .getElementById("clearHistory")
    .addEventListener(
        "click",
        function() {

            const confirmDelete =
                confirm(
                    "Are you sure you want to clear all health history?"
                );


            if (confirmDelete) {

                localStorage.removeItem(
                    historyKey
                );

                renderHistory();

            }

        }
    );


// ================= START =================

renderHistory();