/*====================================================
            JAPAM TRACKER
            script.js
            PART 1
====================================================*/

/*==========================
    LOCAL STORAGE KEYS
==========================*/

const STORAGE_KEY = "japamTracker";

/*==========================
    DEFAULT DATA
==========================*/

const defaultData = {

    goalSets: 24,
    beadsPerSet: 108,

    currentSet: 1,
    currentChant: 0,

    todaySets: 0,
    todayChants: 0,

    lifetimeSets: 0,
    lifetimeChants: 0,

    streak: 0,

    history: {},

    theme: "light",

    sound: true,

    vibration: true,

    lastDate: new Date().toDateString(),
    currentSetCounts: {}

};

/*==========================
    LOAD DATA
==========================*/

let data = JSON.parse(
    localStorage.getItem(STORAGE_KEY)
) || defaultData;

/*==========================
    SAVE DATA
==========================*/

function saveData(){

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
    );

}

/*==========================
    SHORTCUT
==========================*/

function $(id){

    return document.getElementById(id);

}

/*==========================
    DATE
==========================*/

function updateDateTime(){

    const now = new Date();

    $("todayDate").textContent =
        now.toDateString();

    $("clock").textContent =
        now.toLocaleTimeString([],{

            hour:"2-digit",
            minute:"2-digit"

        });

}

setInterval(updateDateTime,1000);

/*==========================
    GREETING
==========================*/

function updateGreeting(){

    const hour = new Date().getHours();

    let text = "";

    if(hour<12){

        text="Good Morning 🌸";

    }

    else if(hour<17){

        text="Good Afternoon ☀️";

    }

    else{

        text="Good Evening 🌙";

    }

    $("greeting").textContent=text;

}

/*==========================
    THEME
==========================*/

function applyTheme(){

    if(data.theme==="dark"){

        document.body.classList.add("dark");

        $("themeBtn").textContent="☀️";

    }

    else{

        document.body.classList.remove("dark");

        $("themeBtn").textContent="🌙";

    }

}

$("themeBtn").addEventListener("click",()=>{

    data.theme=
        data.theme==="light"
        ?"dark"
        :"light";

    applyTheme();

    saveData();

});

/*==========================
    DASHBOARD
==========================*/

function updateDashboard(){

    $("currentSet").textContent=
        `${data.currentSet} / ${data.goalSets}`;

    $("currentChant").textContent=
        `${data.currentChant} / ${data.beadsPerSet}`;

    $("chantCount").textContent=
        data.currentChant;

    $("goalSets").textContent=
        `${data.goalSets} Sets`;

    $("goalChants").textContent=
        `${data.goalSets*data.beadsPerSet} Chants`;

}

/*==========================
    DAILY RESET
==========================*/

function checkNewDay(){

    const today =
        new Date().toDateString();

    if(today!==data.lastDate){

        data.lastDate=today;

        data.currentSet=1;
        data.currentChant=0;

        data.todaySets=0;
        data.todayChants=0;

        saveData();

    }

}

/*==========================
    START
==========================*/

checkNewDay();

updateDateTime();

updateGreeting();

applyTheme();

updateDashboard();

saveData();

/*====================================================
            script.js
            PART 2
            Counter & Progress
====================================================*/

/*==========================
    UPDATE PROGRESS
==========================*/

function updateProgress(){

    const totalGoal =
        data.goalSets * data.beadsPerSet;

    const completedChants =
        (data.currentSet - 1) *
        data.beadsPerSet +
        data.currentChant;

    const percent =
        Math.min(
            (completedChants / totalGoal) * 100,
            100
        );

    $("progressFill").style.width =
        percent + "%";

    $("progressPercent").textContent =
        percent.toFixed(0) + "%";

    $("setProgress").textContent =
        `${data.currentSet-1} / ${data.goalSets}`;

    $("chantProgress").textContent =
        `${completedChants} / ${totalGoal}`;

    $("remaining").textContent =
        totalGoal - completedChants;

}

/*==========================
    SAVE CURRENT SET
==========================*/

function saveCurrentSet(){

    if(!data.currentSetCounts){

        data.currentSetCounts = {};

    }

    data.currentSetCounts[data.currentSet] =
        data.currentChant;

}

/*==========================
    LOAD SET
==========================*/

function loadSet(set){

    if(!data.currentSetCounts){

        data.currentSetCounts = {};

    }

    data.currentChant =
        data.currentSetCounts[set] || 0;

}

/*==========================
    COMPLETE SET
==========================*/

function completeSet(){

    data.todaySets++;

    data.lifetimeSets++;

    saveCurrentSet();

    if(data.sound){

        $("bell").play();

    }

    if(
        data.vibration &&
        navigator.vibrate
    ){

        navigator.vibrate(300);

    }

    if(data.currentSet < data.goalSets){

        data.currentSet++;

        loadSet(data.currentSet);

    }
    else{

        showPopup();

    }

}

/*==========================
    PLUS BUTTON
==========================*/

$("plusBtn").addEventListener("click",()=>{

    data.currentChant++;

    data.todayChants++;

    data.lifetimeChants++;

    if(
        data.currentChant >=
        data.beadsPerSet
    ){

        data.currentChant =
            data.beadsPerSet;

        completeSet();

    }

    saveCurrentSet();

    updateDashboard();

    updateProgress();

    saveData();

});

/*==========================
    MINUS BUTTON
==========================*/

$("minusBtn").addEventListener("click",()=>{

    if(data.currentChant>0){

        data.currentChant--;

        data.todayChants--;

        data.lifetimeChants--;

    }

    saveCurrentSet();

    updateDashboard();

    updateProgress();

    saveData();

});

/*==========================
    PREVIOUS SET
==========================*/

$("prevSet").addEventListener("click",()=>{

    if(data.currentSet>1){

        saveCurrentSet();

        data.currentSet--;

        loadSet(data.currentSet);

        updateDashboard();

        updateProgress();

        saveData();

    }

});

/*==========================
    NEXT SET
==========================*/

$("nextSet").addEventListener("click",()=>{

    if(data.currentSet<data.goalSets){

        if(

            data.currentChant <
            data.beadsPerSet

        ){

            const ok = confirm(

                "Move to next set without completing this one?"

            );

            if(!ok){

                return;

            }

        }

        saveCurrentSet();

        data.currentSet++;

        loadSet(data.currentSet);

        updateDashboard();

        updateProgress();

        saveData();

    }

});

/*==========================
    POPUP
==========================*/

function showPopup(){

    $("successPopup")
        .classList
        .add("show");

}

$("closePopup")
.addEventListener("click",()=>{

    $("successPopup")
        .classList
        .remove("show");

});

/*==========================
    INITIAL
==========================*/

updateProgress();
/*====================================================
            script.js
            PART 3
            Statistics + History + Calendar
====================================================*/

/*==========================
    STATISTICS
==========================*/

function updateStatistics(){

    $("todaySets").textContent =
        data.todaySets;

    $("todayChants").textContent =
        data.todayChants;

    $("lifeSets").textContent =
        data.lifetimeSets;

    $("lifeChants").textContent =
        data.lifetimeChants;

    $("streak").textContent =
        data.streak + " Days";

}

/*==========================
    SAVE HISTORY
==========================*/

function saveHistory(){

    const today = new Date().toDateString();

    data.history[today] = {

        sets: data.todaySets,

        chants: data.todayChants,

        completed:
            data.todaySets >= data.goalSets

    };

}

/*==========================
    HISTORY LIST
==========================*/

function renderHistory(){

    const list = $("historyList");

    list.innerHTML = "";

    const dates =
        Object.keys(data.history).reverse();

    if(dates.length===0){

        list.innerHTML =
            "<p>No history available.</p>";

        return;

    }

    dates.forEach(date=>{

        const day =
            data.history[date];

        const div =
            document.createElement("div");

        div.className =
            "historyItem";

        div.innerHTML = `

            <div>

                <strong>${date}</strong>

                <br>

                ${day.sets} Sets

            </div>

            <div>

                ${day.chants} Chants

            </div>

        `;

        list.appendChild(div);

    });

}

/*==========================
    CLEAR HISTORY
==========================*/

$("clearHistory").addEventListener("click",()=>{

    if(confirm("Delete all history?")){

        data.history = {};

        saveData();

        renderHistory();

    }

});

/*==========================
    STREAK
==========================*/

function updateStreak(){

    if(data.todaySets >= data.goalSets){

        data.streak = 1;

        const dates =
            Object.keys(data.history);

        dates.sort();

        for(let i=dates.length-1;i>0;i--){

            const current =
                new Date(dates[i]);

            const previous =
                new Date(dates[i-1]);

            const diff =
                (current-previous)/
                (1000*60*60*24);

            if(diff===1 &&
                data.history[dates[i-1]].completed){

                data.streak++;

            }
            else{

                break;

            }

        }

    }

}

/*==========================
    CALENDAR
==========================*/

function renderCalendar(){

    const grid =
        $("calendarGrid");

    grid.innerHTML = "";

    const today =
        new Date();

    const year =
        today.getFullYear();

    const month =
        today.getMonth();

    $("monthName").textContent =
        today.toLocaleString("default",{

            month:"long",

            year:"numeric"

        });

    const firstDay =
        new Date(year,month,1).getDay();

    const totalDays =
        new Date(year,month+1,0).getDate();

    for(let i=0;i<firstDay;i++){

        const empty =
            document.createElement("div");

        empty.className="empty";

        grid.appendChild(empty);

    }

    for(let d=1;d<=totalDays;d++){

        const cell =
            document.createElement("div");

        cell.textContent=d;

        const key =
            new Date(year,month,d)
            .toDateString();

        if(data.history[key]){

            if(data.history[key].completed){

                cell.classList.add(
                    "completed"
                );

            }
            else if(
                data.history[key].chants>0
            ){

                cell.classList.add(
                    "partial"
                );

            }

        }

        if(d===today.getDate()){

            cell.classList.add(
                "today"
            );

        }

        grid.appendChild(cell);

    }

}

/*==========================
    UPDATE ALL
==========================*/

function refreshUI(){

    updateDashboard();

    updateProgress();

    updateStatistics();

    saveHistory();

    updateStreak();

    renderHistory();

    renderCalendar();

    saveData();

}

refreshUI();
/*====================================================
            script.js
            PART 4
            Settings + Daily Reset + Init
====================================================*/

/*==========================
    SETTINGS
==========================*/

$("goalSelect").value = data.goalSets;
$("beadsInput").value = data.beadsPerSet;
$("soundToggle").checked = data.sound;
$("vibrationToggle").checked = data.vibration;

/* Daily Goal */

$("goalSelect").addEventListener("change", () => {

    data.goalSets = parseInt($("goalSelect").value);

    updateDashboard();
    updateProgress();
    saveData();

});

/* Beads */

$("beadsInput").addEventListener("change", () => {

    const beads = parseInt($("beadsInput").value);

    if(beads > 0){

        data.beadsPerSet = beads;

        if(data.currentChant > beads){

            data.currentChant = beads;

        }

        updateDashboard();
        updateProgress();
        saveData();

    }

});

/* Sound */

$("soundToggle").addEventListener("change", () => {

    data.sound = $("soundToggle").checked;

    saveData();

});

/* Vibration */

$("vibrationToggle").addEventListener("change", () => {

    data.vibration = $("vibrationToggle").checked;

    saveData();

});

/*==========================
    RESET TODAY
==========================*/

$("resetToday").addEventListener("click", () => {

    const ok = confirm(
        "Reset today's progress?"
    );

    if(!ok) return;

    data.currentSet = 1;
    data.currentChant = 0;

    data.todaySets = 0;
    data.todayChants = 0;

    data.currentSetCounts = {};

    updateDashboard();
    updateProgress();
    updateStatistics();

    saveData();

});

/*==========================
    DAILY RESET
==========================*/

function performDailyReset(){

    const today =
        new Date().toDateString();

    if(today !== data.lastDate){

        saveHistory();

        if(data.todaySets >= data.goalSets){

            data.streak++;

        }else{

            data.streak = 0;

        }

        data.lastDate = today;

        data.currentSet = 1;
        data.currentChant = 0;

        data.todaySets = 0;
        data.todayChants = 0;

        data.currentSetCounts = {};

        saveData();

    }

}

/*==========================
    FIX SET COMPLETION
==========================*/

const oldCompleteSet = completeSet;

completeSet = function(){

    data.todaySets++;

    data.lifetimeSets++;

    saveCurrentSet();

    if(data.sound){

        $("bell").currentTime = 0;
        $("bell").play().catch(()=>{});

    }

    if(data.vibration && navigator.vibrate){

        navigator.vibrate(300);

    }

    if(data.currentSet < data.goalSets){

        data.currentSet++;

        data.currentChant = 0;

        saveCurrentSet();

    }else{

        data.currentChant = data.beadsPerSet;

        showPopup();

    }

    refreshUI();

};

/*==========================
    INITIALIZE
==========================*/

function init(){

    performDailyReset();

    updateDateTime();

    updateGreeting();

    applyTheme();

    refreshUI();

}

init();

/*==========================
    LIVE CLOCK
==========================*/

setInterval(() => {

    updateDateTime();

},1000);
