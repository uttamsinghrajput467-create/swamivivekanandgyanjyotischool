/* ================= 1. AI BACKEND CONNECTION ================= */

"use strict";

const API =
    "https://school-quiz-ai.uttamsinghrajput467.workers.dev";

const SUBJECTS = [
    ["∑", "गणित", "Mathematics"],
    ["वि", "विज्ञान", "Science"],
    ["A", "अंग्रेज़ी", "English"],
    ["अ", "हिंदी", "Hindi"],
    ["◎", "सामान्य ज्ञान", "General Knowledge"],
    ["▤", "सामाजिक विज्ञान", "Social Science"]
];

const COUNTS = [10, 15, 20, 25];

const $ = id => document.getElementById(id);

const all = selector =>
    document.querySelectorAll(selector);

const state = {
    subject: "गणित",
    count: 20,
    question: null,
    choice: null,
    result: null
};

let timer = null;
let busy = false;
let endTime = 0;


/* ================= 2. API REQUEST ================= */

async function api(path, body) {

    const res = await fetch(API + path, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(body)

    });

    const data = await res.json();

    if (!res.ok) {

        const err = new Error(
            data.error || "Server error"
        );

        err.status = res.status;

        throw err;

    }

    return data;

}


/* ================= 3. SCREEN NAVIGATION ================= */

function showScreen(index) {

    all(".stage").forEach((screen, i) => {

        screen.classList.toggle(
            "active",
            i === index
        );

    });

    all(".subjectname").forEach(el => {

        el.textContent = state.subject;

    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* ================= 4. SUBJECT SELECTION ================= */

function setupSelections() {

    SUBJECTS.forEach(([icon, hi, en]) => {

        const b = document.createElement("button");

        b.className = "subject" +

            (
                hi === state.subject
                    ? " selected"
                    : ""
            );

        b.innerHTML = `

            <span class="ico">${icon}</span>

            <span>
                <b>${hi}</b>
                <small>${en}</small>
            </span>

        `;

        b.onclick = () => {

            state.subject = hi;

            all(".subject").forEach(x => {

                x.classList.remove("selected");

            });

            b.classList.add("selected");

        };

        $("subjects").append(b);

    });


    /* ========= CLASS SELECTION ========= */

    $("class").add(

        new Option(
            "अपनी कक्षा चुनें",
            ""
        )

    );

    for (let i = 1; i <= 12; i++) {

        $("class").add(

            new Option(
                "कक्षा " + i,
                String(i)
            )

        );

    }


    /* ========= QUESTION COUNT ========= */

    COUNTS.forEach(n => {

        const b = document.createElement("button");

        b.textContent = n + " प्रश्न";

        if (n === state.count) {

            b.classList.add("on");

        }

        b.onclick = () => {

            state.count = n;

            all(".counts button").forEach(x => {

                x.classList.remove("on");

            });

            b.classList.add("on");

        };

        $("counts").append(b);

    });

}


/* ================= 5. START REAL AI QUIZ ================= */

async function startQuiz() {

    if (busy || !$("agree").checked) return;

    if (

        !$("name").value.trim() ||

        !$("class").value

    ) {

        showScreen(1);

        return;

    }

    busy = true;

    const btn = $("start");

    btn.disabled = true;

    btn.textContent =
        "प्रश्नपत्र तैयार हो रहा है...";


    try {

        const data = await api("/start", {

            name: $("name").value.trim(),

            grade: Number($("class").value),

            subject: state.subject,

            count: state.count

        });

        showQuestion(data);

    } catch (err) {

        alert(

            err.message +

            "\nकृपया थोड़ी देर बाद पुनः प्रयास करें।"

        );

    } finally {

        busy = false;

        btn.textContent = "Quiz शुरू करें →";

        btn.disabled = !$("agree").checked;

    }

}


/* ================= 6. QUESTION DISPLAY ================= */

function nextButton() {

    return document.querySelector("#s3 .primary");

}


function stopTimer() {

    clearInterval(timer);

    timer = null;

}


/* ================= QUESTION DISPLAY ================= */

function showQuestion(data) {

    stopTimer();

    if (data.done) {

        showResult(data);

        return;

    }

    state.question = data;

    state.choice = null;

    endTime = 0;

    showScreen(3);


    /* Question number */

    document.querySelector(
        "#s3 .quiztop b"
    ).textContent =

        "प्रश्न " +
        (data.index + 1) +
        " / " +
        data.total;


    /* Question text */

    document.querySelector(
        "#s3 .qtext"
    ).textContent = data.question;


    document.querySelector(
        "#s3 .meta"
    ).textContent =

        "कक्षा " + $("class").value;


    /* Progress bar */

    document.querySelector(
        "#s3 .progress i"
    ).style.width =

        ((data.index + 1) / data.total * 100) + "%";


    /* Display all four options */

    all("#s3 .opt").forEach((b, i) => {

        b.replaceChildren();

        const letter = document.createElement("b");

        letter.textContent = "ABCD"[i];

        b.append(

            letter,

            document.createTextNode(
                " " + data.options[i]
            )

        );

        b.classList.remove("on");

        b.disabled = true;


        b.onclick = () => {

            if (

                busy ||

                endTime === 0 ||

                performance.now() >= endTime

            ) return;


            state.choice = i;


            all("#s3 .opt").forEach(x => {

                x.classList.remove("on");

            });


            b.classList.add("on");

            nextButton().disabled = false;

        };

    });


    /* Keep timer paused during voice */

    $("clock").textContent = data.seconds;

    $("listen-question").disabled = true;

    nextButton().disabled = true;

    nextButton().textContent = "प्रश्न सुनें...";


    let opening = false;


/* ================= ACTIVATE COUNTDOWN ================= */

    function activateTimer(serverData) {

        state.question = serverData;

        endTime =

            performance.now() +

            serverData.remainingMs;


        all("#s3 .opt").forEach(b => {

            b.disabled = false;

        });


        $("listen-question").disabled = false;

        nextButton().textContent = "अगला →";

        nextButton().onclick = submitAnswer;

        nextButton().disabled = true;


        const updateClock = () => {


            const ms = Math.max(

                0,

                endTime - performance.now()

            );


            $("clock").textContent =

                Math.ceil(ms / 1000);


            if (ms <= 0 && !busy) {

                stopTimer();

                submitAnswer();

            }

        };


        timer = setInterval(

            updateClock,

            100

        );

        updateClock();

    }


/* ================= START TIMER AFTER VOICE ================= */

    async function beginTimer() {

        if (

            opening ||

            state.question !== data

        ) return;


        opening = true;


        try {

            const serverData = await api("/begin", {

                attemptId: data.attemptId,

                index: data.index

            });


            if (state.question !== data) return;


            if (serverData.done) {

                showResult(serverData);

                return;

            }


            if (serverData.index !== data.index) {

                showQuestion(serverData);

                return;

            }


            activateTimer(serverData);


        } catch (error) {

            alert(

                error.message +

                "\nकृपया पुनः प्रयास करें।"

            );

            nextButton().textContent =
                "पुनः प्रयास करें";

            nextButton().disabled = false;

            nextButton().onclick = beginTimer;


        } finally {

            opening = false;

        }

    }


    /* Continue existing timer if already started */

    if (data.timerStarted) {

        activateTimer(data);

    } else {

        speakQuestion(beginTimer);

    }

}

/* ================= 7. ANSWER SUBMISSION ================= */

async function submitAnswer() {

    if (busy || !state.question) return;

    if (

        state.choice === null &&

        performance.now() < endTime

    ) return;


    busy = true;

    stopTimer();


    if ("speechSynthesis" in window) {

        speechSynthesis.cancel();

    }


    nextButton().disabled = true;

    nextButton().textContent =
        "जाँच हो रही है...";


    all("#s3 .opt").forEach(b => {

        b.disabled = true;

    });


    const payload = {

        attemptId: state.question.attemptId,

        index: state.question.index,

        choice: state.choice

    };


    try {

        let data;


        try {

            data = await api(
                "/answer",
                payload
            );

        } catch (e) {

            if (e.status !== 409) throw e;

            await new Promise(resolve =>

                setTimeout(resolve, 700)

            );

            data = await api(
                "/answer",
                payload
            );

        }


        busy = false;

        showQuestion(data);


    } catch (e) {

        alert(

            e.message +

            "\nदोबारा प्रयास करें।"

        );

        nextButton().textContent =
            "पुनः प्रयास करें";

        nextButton().disabled = false;


    } finally {

        busy = false;

    }

}


/* ================= 8. QUESTION AND OPTION VOICE ================= */

/* ================= QUESTION VOICE ================= */

function speakQuestion(onFinished) {

    if (!state.question) return;


    const callback =

        typeof onFinished === "function"

            ? onFinished

            : null;


    if (!("speechSynthesis" in window)) {

        if (callback) callback();

        return;

    }


    const q = state.question;

    speechSynthesis.cancel();


    const isEnglish =
        state.subject === "अंग्रेज़ी";


    const content =

        q.question + "। " +

        q.options.map((o, i) =>

            (

                isEnglish

                    ? "Option " + "ABCD"[i]

                    : "विकल्प " +
                      ["ए", "बी", "सी", "डी"][i]

            ) + " " + o

        ).join("। ");


    const msg =
        new SpeechSynthesisUtterance(content);


    msg.lang =

        isEnglish ? "en-IN" : "hi-IN";


    msg.rate = 1.05;


    let completed = false;

    let voiceTimeout;


    function finishReading() {

        if (completed) return;

        completed = true;

        clearTimeout(voiceTimeout);


        if (callback) {

            callback();

        }

    }


    /* Voice complete होने के बाद timer start */

    msg.onend = finishReading;


    /* Voice unavailable होने पर quiz चालू रहे */

    msg.onerror = finishReading;


    /* Prevent quiz from getting stuck */

    if (callback) {

        voiceTimeout = setTimeout(() => {

            speechSynthesis.cancel();

            finishReading();

        }, 55000);

    }


    try {

        speechSynthesis.speak(msg);

    } catch (error) {

        finishReading();

    }

}


/* ================= 9. CERTIFICATE CATEGORY ================= */

function resultTitle(percent) {

    if (percent >= 90) {

        return "विशिष्ट उत्कृष्टता प्रमाणपत्र";

    } else if (percent >= 75) {

        return "उत्कृष्टता प्रमाणपत्र";

    } else if (percent >= 60) {

        return "योग्यता प्रमाणपत्र";

    } else if (percent >= 40) {

        return "उपलब्धि प्रमाणपत्र";

    } else {

        return "सहभागिता प्रमाणपत्र";

    }

}

/* ================= 10. REAL QUIZ RESULT ================= */

function showResult(data) {

    stopTimer();


    if ("speechSynthesis" in window) {

        speechSynthesis.cancel();

    }


    state.question = null;

    state.result = data;


    const percent = Math.round(

        data.score / data.total * 100

    );


    showScreen(4);


    $("resultname").textContent = data.name;

    $("resultclass").textContent = data.grade;


    document.querySelector(
        "#s4 .heading"
    ).textContent =

        percent >= 80

            ? "उत्कृष्ट प्रदर्शन!"

            : "प्रश्नोत्तरी पूर्ण हुई";


    document.querySelector(
        ".ring strong"
    ).textContent = percent + "%";


    document.querySelector(
        ".ring"
    ).style.background =

        `conic-gradient(
            #2e795c ${percent}%,
            #e7edf4 0
        )`;


    const stats = all(".stats .stat strong");


  stats[0].textContent = data.total;


    stats[1].textContent = data.score;


    stats[2].textContent =

        data.wrong + data.skipped;


    document.querySelector(
        ".certificate b"
    ).textContent = resultTitle(percent);


    /* Remove old sample certificate link */

    const link =
        document.querySelector(".certbtn");

    link.removeAttribute("href");

    link.removeAttribute("download");

   link.hidden = !data.certificate;

link.textContent = "प्रमाणपत्र देखें";

link.href = "#";

link.onclick = function (event) {

    event.preventDefault();

    if (state.result && state.result.certificate) {

        downloadCertificate(state.result);

    }

};


    document.querySelector(
        ".certificate span"
    ).textContent =

        data.certificate

            ? "क्रमांक: " +
              data.certificate.serial

            : data.testMode

                ? "परीक्षण मोड — वास्तविक क्रमांक अभी जारी नहीं होगा"

                : "प्रमाणपत्र की सीमा पूरी हो गई है।";

document.querySelector("#s4 .notice").style.display = "none";

}


/* ================= 11. INITIALIZE REAL QUIZ ================= */

function init() {


    /* Remove preview navigation */

    document.querySelector(
        ".previewbar"
    )?.remove();


    /* Remove footer preview text */

    document.querySelector(
        ".foot"
    ).lastChild.textContent = "";


    setupSelections();


    /* Back and next navigation */

    all("[data-screen]").forEach(b => {


        if (

            b.id === "start" ||

            b === nextButton()

        ) return;


        const index =
            Number(b.dataset.screen);


        if (index !== 0 && index !== 1) return;


        b.onclick = () => {


            if (index === 0) {

                stopTimer();

                state.result = null;

                state.question = null;

                $("agree").checked = false;

                $("start").disabled = true;

            }


            showScreen(index);

        };

    });


    /* Validate student details */

    $("student-next").onclick = () => {


        if (

            !$("name").value.trim() ||

            !$("class").value

        ) {

            alert(

                "कृपया अपना नाम और कक्षा चुनें।"

            );

            return;

        }


        showScreen(2);

    };


    $("agree").onchange = () => {

        $("start").disabled =
            !$("agree").checked;

    };


    $("start").onclick = startQuiz;

    nextButton().onclick = submitAnswer;

    $("listen-question").onclick =
        speakQuestion;


    showScreen(0);

}


document.addEventListener(

    "DOMContentLoaded",

    init

);
/* ================= CERTIFICATE GENERATOR ================= */

async function downloadCertificate(r) {

    if (!r.certificate) return;

    if (document.fonts) {
        await document.fonts.ready;
    }

    const logo = document.querySelector(".identity img");

    try {
        await logo.decode();
    } catch (error) {}

    if (!logo.complete || !logo.naturalWidth) {

        alert("School logo load नहीं हुआ।");

        return;

    }


    /* ================= HIGH RESOLUTION CANVAS ================= */

    const canvas = document.createElement("canvas");

   canvas.width = 4200;
canvas.height = 2970;

    const c = canvas.getContext("2d");

    c.scale(3, 3);

    const navy = "#102a4b";
    const gold = "#b69251";

    const font =
        '"Noto Sans Devanagari","Nirmala UI",Mangal,Arial,sans-serif';


    /* ================= DRAWING FUNCTIONS ================= */

    function rect(x, y, w, h, color) {

        c.fillStyle = color;

        c.fillRect(x, y, w, h);

    }


    function line(x, y, x2, y2, color = gold, width = 1.5) {

        c.strokeStyle = color;

        c.lineWidth = width;

        c.beginPath();

        c.moveTo(x, y);

        c.lineTo(x2, y2);

        c.stroke();

    }


    function txt(
        value,
        x,
        y,
        size,
        color = navy,
        bold = false,
        align = "center",
        maxWidth = 1200
    ) {

        value = String(value);

        c.fillStyle = color;

        c.textAlign = align;

        c.font =

            (bold ? "700 " : "400 ") +

            size + "px " + font;


        while (

            c.measureText(value).width > maxWidth &&

            size > 14

        ) {

            size--;

            c.font =

                (bold ? "700 " : "400 ") +

                size + "px " + font;

        }

        c.fillText(value, x, y);

    }


    function logoCircle(x, y, size, opacity) {

        c.save();

        c.globalAlpha = opacity;

        c.beginPath();

        c.arc(

            x + size / 2,

            y + size / 2,

            size / 2,

            0,

            Math.PI * 2

        );

        c.clip();

        c.drawImage(logo, x, y, size, size);

        c.restore();

    }


    /* ================= PERFORMANCE CATEGORY ================= */

    const percent = Math.round(

        r.score / r.total * 100

    );

   let certificateTitle = resultTitle(percent);

let performanceText;

let awardType;


if (percent >= 90) {

    performanceText = "असाधारण एवं उत्कृष्ट प्रदर्शन";
    awardType = "trophy";

} else if (percent >= 75) {

    performanceText = "उत्कृष्ट शैक्षणिक प्रदर्शन";
    awardType = "gold";

} else if (percent >= 60) {

    performanceText = "सराहनीय शैक्षणिक प्रदर्शन";
    awardType = "silver";

} else if (percent >= 40) {

    performanceText = "प्रशंसनीय प्रयास एवं प्रदर्शन";
    awardType = "bronze";

} else if (percent > 0) {

    performanceText = "प्रतियोगिता में सहभागिता";
    awardType = "participation";

} else {

    performanceText = "प्रतियोगिता में सहभागिता";
    awardType = "none";

}


    /* ================= CERTIFICATE BACKGROUND ================= */

    rect(0, 0, 1400, 990, navy);

    const paper =
        c.createLinearGradient(0, 0, 1400, 990);

    paper.addColorStop(0, "#fffefa");

    paper.addColorStop(1, "#f7f2e7");

    rect(28, 28, 1344, 934, paper);


    /* ================= RECTANGULAR GOLDEN BORDER ================= */

    c.strokeStyle = gold;

    c.lineWidth = 3;

    c.strokeRect(42, 42, 1316, 906);

    c.lineWidth = 1;

    c.strokeRect(51, 51, 1298, 888);


    /* ================= BACKGROUND SCHOOL LOGO ================= */

    logoCircle(358, 224, 684, 0.085);


    /* ================= HEADER SCHOOL LOGO ================= */

    c.beginPath();

    c.arc(267, 147, 76, 0, Math.PI * 2);

    c.fillStyle = "#ffffff";

    c.fill();

    c.strokeStyle = gold;

    c.lineWidth = 2;

    c.stroke();

    logoCircle(193, 73, 148, 1);


    /* ================= SCHOOL NAME ================= */

    txt(

        "SWAMI VIVEKANAND GYAN JYOTI SCHOOL",

        790, 119, 35,

        navy, true, "center", 930

    );


    txt(

        "स्वामी विवेकानन्द ज्ञान ज्योति स्कूल",

        790, 160, 32,

        navy, true

    );


    txt(

        "Kataichawar, Banafa, Mau (U.P)",

        790, 192, 20,

        "#626b72"

    );


    line(115, 240, 1285, 240);


    /* ================= CERTIFICATE HEADING ================= */
/* Competition title border */

rect(490, 250, 420, 42, "rgba(255, 248, 233, 0.20)");

c.strokeStyle = gold;
c.lineWidth = 1.8;

c.strokeRect(490, 250, 420, 42);


/* Competition title text */

txt(

    "ऑनलाइन प्रश्नोत्तरी प्रतियोगिता",

    700, 278, 20,

    "#937039", true

);


/* Main certificate heading */

txt(

    certificateTitle,

   700, 373, certificateTitle === "सहभागिता प्रमाणपत्र" ? 54 : 66,

    navy, true

);


/* Heading underline */

line(590, 395, 810, 395);


    txt(

        "यह प्रमाणपत्र ससम्मान प्रदान किया जाता है",

        700, 425, 23,

        "#58606a"

    );


    /* ================= STUDENT NAME ================= */

    txt(

        r.name,

        700, 502, 68,

        navy, true, "center", 1120

    );


    line(460, 522, 940, 522);


    txt(

        "ऑनलाइन प्रश्नोत्तरी प्रतियोगिता में सहभागिता एवं प्रदर्शन के लिए",

        700, 563, 22,

        "#29384d"

    );


    txt(

        "यह प्रमाणपत्र प्रदान किया जाता है।",

        700, 593, 22,

        "#29384d"

    );


    /* ================= RESULT DETAILS ================= */

   rect(240, 629, 920, 90, "rgba(16, 42, 75, 0.75)");


    const labels = [

        "कक्षा",

        "विषय",

        "प्राप्तांक",

        "प्रतिशत"

    ];


    const values = [

        String(r.grade),

        r.subject,

        r.score + " / " + r.total,

        percent + "%"

    ];


    labels.forEach((label, i) => {

        const x = 355 + i * 230;


        txt(

            label,

            x, 656, 15,

            "#e4c98d"

        );


        txt(

            values[i],

            x, 692, 28,

            "#ffffff",

            true,

            "center",

            205

        );


        if (i < 3) {

            line(

                x + 115,

                642,

                x + 115,

                705,

                "#9b8052",

                1

            );

        }

    });


   /* ================= PERFORMANCE AWARD ================= */

c.save();


/* ================= GOLDEN TROPHY : 90%+ ================= */

if (awardType === "trophy") {

    c.fillStyle = "#D4AF37";

    c.strokeStyle = "#AD8526";

    c.lineWidth = 3;


    /* Trophy cup */

    c.beginPath();

    c.moveTo(682, 738);

    c.lineTo(718, 738);

    c.lineTo(715, 754);

    c.quadraticCurveTo(712, 765, 700, 768);

    c.quadraticCurveTo(688, 765, 685, 754);

    c.closePath();

    c.fill();

    c.stroke();


    /* Left handle */

    c.beginPath();

    c.moveTo(683, 741);

    c.bezierCurveTo(

        665, 736,

        665, 758,

        689, 759

    );

    c.stroke();


    /* Right handle */

    c.beginPath();

    c.moveTo(717, 741);

    c.bezierCurveTo(

        735, 736,

        735, 758,

        711, 759

    );

    c.stroke();


    /* Trophy stand */

    rect(697, 767, 6, 9, "#C9A13A");

    rect(686, 776, 28, 6, "#AD8526");

}


/* ================= GOLD SILVER BRONZE MEDALS ================= */

else if (

    awardType === "gold" ||

    awardType === "silver" ||

    awardType === "bronze"

) {

    const medalColors = {

        gold: "#D4AF37",

        silver: "#A6ADB7",

        bronze: "#B87333"

    };


    const medalColor = medalColors[awardType];


    /* Left ribbon */

    c.fillStyle = navy;

    c.beginPath();

    c.moveTo(682, 730);

    c.lineTo(695, 730);

    c.lineTo(708, 755);

    c.lineTo(696, 758);

    c.closePath();

    c.fill();


    /* Right ribbon */

    c.beginPath();

    c.moveTo(718, 730);

    c.lineTo(705, 730);

    c.lineTo(692, 755);

    c.lineTo(704, 758);

    c.closePath();

    c.fill();


    /* Medal circle */

    c.beginPath();

    c.arc(

        700, 763, 20,

        0, Math.PI * 2

    );

    c.fillStyle = medalColor;

    c.fill();

    c.strokeStyle = "#796737";

    c.lineWidth = 2;

    c.stroke();


    /* Medal star */

    txt(

        "★",

        700, 773, 27,

        "#ffffff", true

    );

}


/* ================= PARTICIPATION BADGE ================= */

else if (awardType === "participation") {

    c.beginPath();

    c.arc(

        700, 759, 17,

        0, Math.PI * 2

    );

    c.fillStyle = "#496FA0";

    c.fill();


    c.strokeStyle = "#ffffff";

    c.lineWidth = 3;

    c.beginPath();

    c.moveTo(692, 759);

    c.lineTo(698, 765);

    c.lineTo(709, 752);

    c.stroke();

}


/* ================= ZERO MARKS : NO ICON ================= */

c.restore();


/* ================= PERFORMANCE TEXT ================= */

txt(

    performanceText,

    700, 804,

    percent < 40 ? 17 : 23,

    percent < 40 ? "#626b72" : gold,

    true

);



    /* ================= CERTIFICATE SERIAL NUMBER ================= */

    txt(

        "प्रमाणपत्र क्रमांक: " +

        r.certificate.serial,

        120, 843, 17,

        navy, false, "left", 570

    );


    /* ================= AUTOMATIC INDIAN DATE ================= */

    const issuedDate = new Intl.DateTimeFormat(

        "hi-IN",

        {

            dateStyle: "long",

            timeZone: "Asia/Kolkata"

        }

    ).format(

        new Date(r.certificate.issuedAt)

    );


    txt(

        "जारी करने की तिथि: " + issuedDate,

        120, 872, 17,

        navy, false, "left", 570

    );


    /* ================= PRINCIPAL NAME ================= */

    line(975, 839, 1270, 839);


    txt(

        "आत्मा प्रसाद",

        1122, 866, 22,

        navy, true

    );


    txt(

        "प्रधानाचार्य",

        1122, 891, 17,

        "#5c626c"

    );


    /* ================= WEBSITE FOOTER ================= */

    line(115, 906, 1285, 906);


    txt(

        "www.swamivivekanandgyanjyotischool.in",

        700, 927, 16,

        navy

    );


    /* ================= DOWNLOAD PNG CERTIFICATE ================= */
canvas.toBlob(blob => {

    if (!blob) return;

    const url = URL.createObjectURL(blob);

    const dialog = document.createElement("dialog");

    dialog.className = "certificate-preview";

    const closeBtn = document.createElement("button");

    closeBtn.className = "preview-close";

    closeBtn.textContent = "✕";

    closeBtn.onclick = () => dialog.close();


    const heading = document.createElement("h2");

    heading.textContent = "आपका प्रमाणपत्र";


    const img = document.createElement("img");

    img.alt = "विद्यार्थी का प्रमाणपत्र";


    const downloadBtn = document.createElement("a");

    downloadBtn.className = "certificate-download-btn";

    downloadBtn.href = url;

    downloadBtn.download =
        r.certificate.serial + ".png";

    downloadBtn.textContent =
        "⤓ प्रमाणपत्र डाउनलोड करें";

    downloadBtn.hidden = true;


    img.onload = () => {

        downloadBtn.hidden = false;

    };


    dialog.append(

        closeBtn,

        heading,

        img,

        downloadBtn

    );


    dialog.addEventListener("close", () => {

        dialog.remove();

        URL.revokeObjectURL(url);

    });


    document.body.appendChild(dialog);

    img.src = url;

    dialog.showModal();

}, "image/png");
}