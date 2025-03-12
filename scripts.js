let users = {}; 
let loggedInUser = null; 
let graphicalPasswordMode = false;
let graphicalPasswordPoints = [];
let graphicalPasswordPointsLogin = [];
let images = ["Image1.jpeg", "Image2.jpg"]; 
let currentImageIndex = 0;

//Toggle between login/signup
function setMode(mode) {
    if (mode === 'Create') {
        showSignup();
    } else if (mode === 'Check') {
        showLogin();
    }
}

//Show or hide the signup/login
function showSignup() {
    document.getElementById("signupSection").style.display = "block";
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("usernameSignup").value = "";
    checkUsernameSignup(); //Check if username is entered (and thus hide stuff if not)
}

function showLogin() {
    document.getElementById("loginSection").style.display = "block";
    document.getElementById("signupSection").style.display = "none";
}

//Close button, gonna be replaced with pop up eventually
function closeSection(section) {
    document.getElementById(section).style.display = "none";
}

//Hide or show next sections based on if username is entered or not in signup
function checkUsernameSignup() {
    let usernameField = document.getElementById("usernameSignup").value;
    let passwordSection = document.getElementById("passwordSection");
    if (usernameField) {
        passwordSection.style.display = "block";
    } else {
        passwordSection.style.display = "none";
    }
}

//Toggle between graphical and text password (Sign Up)
function toggleGraphicalInputSignUp() {
    if (document.getElementById("graphicalCheckboxSignup").checked) {
        document.getElementById("graphicalPasswordContainer").style.display = "block";
        graphicalPasswordMode = true;
        document.getElementById("passwordSignup").style.display = "none"; 
    } else {
        document.getElementById("graphicalPasswordContainer").style.display = "none";
        graphicalPasswordMode = false;
        document.getElementById("passwordSignup").style.display = "block"; 
    }
}



//Toggle graphical password (Login)
function toggleGraphicalInputLogin() {
    const graphicalPasswordContainerLogin = document.getElementById("graphicalPasswordContainerLogin");
    const passwordLogin = document.getElementById("passwordLogin");
    const graphicalCheckboxLogin = document.getElementById("graphicalCheckboxLogin");
    
    if (graphicalCheckboxLogin.checked) {
        graphicalPasswordContainerLogin.style.display = "block";  
        passwordLogin.style.display = "none"; 
        graphicalPasswordMode = true;  //Set mode to true------
    } else {
        graphicalPasswordContainerLogin.style.display = "none";  
        passwordLogin.style.display = "block"; 
        graphicalPasswordMode = false;  //Set mode to false -------
    }
}

//Get points using canvas (makes dots as you click). Use w3Schools for help with this cos is confusing
let canvasSignup = document.getElementById("graphicalCanvasSignup");
let ctx = canvasSignup.getContext("2d");
canvasSignup.addEventListener("click", function(e) {
    if (graphicalPasswordMode) {

        const rect = canvasSignup.getBoundingClientRect();
        const x = e.clientX - rect.left; //RELATIVE TO CANVAS SIZE
        const y = e.clientY - rect.top;

        graphicalPasswordPoints.push({x: x, y: y});

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        //console.log('Login clicked: ', { x, y });
    }
});

//Toggle through images (Sign Up)
function nextImageSignUp() {
    currentImageIndex = (currentImageIndex + 1) % images.length;
    document.getElementById("imageContainerSignup").style.backgroundImage = "url('" + images[currentImageIndex] + "')";
}

//Reset all points on canvas (SignUp)
function resetGraphicalPasswordSignUp() {
    graphicalPasswordPoints = [];
    let ctx = canvasSignup.getContext("2d");
    ctx.clearRect(0, 0, canvasSignup.width, canvasSignup.height); 
    
}



//CREATE ACCOUNT--------------
function createAccount(event) {
    event.preventDefault();
    var enteredUsername = document.getElementById("usernameSignup").value;
    var enteredPassword = document.getElementById("passwordSignup").value;

    if (graphicalPasswordMode) {
        //Keeps info on which one was used so can be checked on login
        users[enteredUsername] = {password: graphicalPasswordPoints, type: "graphical"};
    } else {
        users[enteredUsername] = {password: enteredPassword, type: "text"};
    }
    alert("Account created successfully!");
    closeSection('signupSection');
}




let canvasLogin = document.getElementById("graphicalCanvasLogin");
let ctxLogin = canvasLogin.getContext("2d");
canvasLogin.addEventListener("click", function(e) {
   
    if (graphicalPasswordMode) {
        const rect = canvasLogin.getBoundingClientRect();
        const x = e.clientX - rect.left;   //RELATIVE TO CANVAS SIZE
        const y = e.clientY - rect.top;   

        graphicalPasswordPointsLogin.push({x: x, y: y});
        
        ctxLogin.beginPath();
        ctxLogin.arc(x, y, 5, 0, Math.PI * 2);
        ctxLogin.fill();

        //console.log('Login clicked coordinates: ', { x, y });
    } 
});

//Reset points (Login)
function resetGraphicalPasswordLogin() {
    graphicalPasswordPointsLogin = []; 
    let ctxLogin = canvasLogin.getContext("2d");
    ctxLogin.clearRect(0, 0, canvasLogin.width, canvasLogin.height); 
}

//Image toggle (Login)
function nextImageLogin() {
    currentImageIndex = (currentImageIndex + 1) % images.length;
    document.getElementById("imageContainerLogin").style.backgroundImage = "url('" + images[currentImageIndex] + "')";
}


//LOGIN FUNCTION
function checkLogin(event) {
    event.preventDefault();
    var enteredUsername = document.getElementById("usernameLogin").value;
    var enteredPassword = document.getElementById("passwordLogin").value;

    if (graphicalPasswordPointsLogin.length > 0 && users[enteredUsername]?.type === "graphical") {
        
        //Check graphic password-----------
        let storedPoints = users[enteredUsername].password;
        let match = true;

        //This works I think? ------- YES IT DOES
        storedPoints.forEach((storedPoint, index) => {
            let clickedPoint = graphicalPasswordPointsLogin[index];
            //Current on 10px threshold
            if (Math.abs(storedPoint.x - clickedPoint.x) > 10 || Math.abs(storedPoint.y - clickedPoint.y) > 10) {
                match = false;
            }
        });
        if (match) {
            alert("Login successful!");
            //TO keep on refresh:
            loggedInUser = enteredUsername;
            //Set navbar to name and logout button
            updateNavbar();
            //CLose
            closeSection('loginSection');
        } else {
            alert("Incorrect password!");
        }

    } else if (enteredPassword === users[enteredUsername]?.password) {
        //Text password---------------------
        loggedInUser = enteredUsername;
        updateNavbar();
        alert("Login successful!");
        closeSection('loginSection');
    } else {
        alert("Incorrect password!");
    }
}



//Update top right bit of username and logout
function updateNavbar() {
    document.getElementById("UsernameNlogout").style.display="flex";
    document.getElementById("hiUsername").textContent = "Hello, " + loggedInUser;
}

//Actual logout function
function logout() {
    loggedInUser = null;
    document.getElementById("UsernameNlogout").style.display="none";
}





