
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
        }

    function changeImage() {
            currentImageIndex = (currentImageIndex + 1) % images.length;
            document.getElementById("passwordBacking").style.backgroundImage = `url(${images[currentImageIndex]})`;
        }
    






//Login section-----------------------------------------
function checkLogin(event) {
    event.preventDefault(); 

    var username = document.getElementById("uname").value;
    var password = document.getElementById("psw").value;
    
    if (username === "Test" && password === "Password") {
        alert("Login successful!");
        document.getElementById("hiUsername").textContent = "Hi, " + username;
        document.getElementById("UsernameNlogout").style.display = "flex";

        
    } else {
        alert("Incorrect username or password!");
    }
}

function logout(){
    document.getElementById("UsernameNlogout").style.display = "none";
}

