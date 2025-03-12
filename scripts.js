
//Graphical password section------------------------------------
let images = ["Image1.jpeg", "Image2.jpg"];
    let currentImageIndex = 0;
    let savedPoints=[];
    let mode = "Create";

    document.getElementById("passwordBacking").style.backgroundImage = `url(${images[currentImageIndex]})`;
    
    document.getElementById("passwordBacking").addEventListener('mousedown', logDown);

    function logDown(loc) {
            let x = loc.offsetX;
            let y = loc.offsetY;
            
            if (mode == 'Create') {
                savedPoints.push({x, y});
                console.log("Created:", savedPoints);
            } 
            if (mode == 'Check') {
                let close = savedPoints.find(point => 
                    Math.abs(point.x - x) <= 10 && Math.abs(point.y - y) <= 10
                );
                
                
                alert(close ? "Correct!" : "Access Denied!");
            } 
            
        }

    function setMode(newMode) {
        mode = newMode;
        document.getElementById("currentMode").innerText = `Mode: ${mode}`;
    }

    function changeImage() {
            currentImageIndex = (currentImageIndex + 1) % images.length;
            document.getElementById("passwordBacking").style.backgroundImage = `url(${images[currentImageIndex]})`;
        }
    






//Login section-----------------------------------------

//CHECK IF ALREADY LOGGED IN
document.addEventListener("DOMContentLoaded", function () {
    var storedUsername = localStorage.getItem("loggedInUser");
    if (storedUsername) {
        updateUI(storedUsername);
    }
});

//LOGIN USING ARRAY (in future use backend)
function checkLogin(event) {
    event.preventDefault();

    var enteredUsername = document.getElementById("uname").value;
    var enteredPassword = document.getElementById("psw").value;

    var logins = {
        "User": "Password",
        "Admin": "Password"
    };

    if (logins[enteredUsername] && logins[enteredUsername] === enteredPassword) {
        alert("Login successful!");

        localStorage.setItem("loggedInUser", enteredUsername);

        updateUI(enteredUsername);
    } 
    else {
        alert("Incorrect username or password!");
    }
}

//UPDATE TOP RIGHT
function updateUI(username) {
    document.getElementById("hiUsername").textContent = "Hi, " + username;
    document.getElementById("UsernameNlogout").style.display = "flex";
    document.getElementById("loginForm").style.display = "none"; 
}

function logout() {
    localStorage.removeItem("loggedInUser");

    document.getElementById("UsernameNlogout").style.display = "none";
    document.getElementById("loginForm").style.display = "block";
}