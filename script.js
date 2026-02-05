let encodebtn = document.getElementById("encodebtn");
let canvasbox = document.getElementById("canvasbox");
let secretTextField = document.getElementById("secretText");
let loadingSpinner = document.getElementById("loadingSpinner");

let loadedImage;
let encodedImage;

let decodebtn = document.getElementById("decodebtn");
let decodebtn1 = document.getElementById("profile-tab");
let decodeimage2fileinput = document.getElementById("decodeimage2");

let receiverEmailInput = document.getElementById("receiverEmail");
let sendEmailBtn = document.getElementById("sendEmailBtn");

let imageFileDataURL;
let imageUrl;

// Initialize EmailJS
emailjs.init("8cOHireCurRRxv6hx"); // Replace with your user ID from EmailJS

// Function to handle the encoding of the image
async function encodeImageToBase64(image) {
    return new Promise((resolve, reject) => {
        try {
            const imageUrl = image.canvas.toDataURL("image/png");
 // Get the image as Base64-encoded string
            resolve(imageUrl);
        } catch (error) {
            reject(error);
        }
    });
}

// Cloudinary upload function
function uploadToCloudinary(base64Image) {
    return new Promise((resolve, reject) => {
        const cloudinaryUrl = "https://api.cloudinary.com/v1_1/dibtzxz22/image/upload";  // Replace with your Cloudinary cloud name
        const formData = new FormData();
        formData.append("file", base64Image);  // Attach the base64-encoded image
        formData.append("upload_preset", "YOUR_UPLOAD_PRESET");  // You can create an upload preset in your Cloudinary account

        fetch(cloudinaryUrl, {
            method: "POST",
            body: formData,
        })
            .then((response) => response.json())
            .then((data) => {
                if (data.secure_url) {
                    resolve(data.secure_url);  // Cloudinary will return a URL for the uploaded image
                } else {
                    reject("Failed to upload image to Cloudinary");
                }
            })
            .catch((error) => reject(error));
    });
}

let sketch = (s) => {
    s.setup = () => {
        s.noLoop();
    };

    encodebtn.addEventListener("click", async () => {
        loadingSpinner.style.display = "block";
        console.log("Fetching and encoding random image...");

        try {
            let randomImageUrl = "https://picsum.photos/300/300";
            loadedImage = await s.loadImage(randomImageUrl, async () => {
                s.createCanvas(loadedImage.width, loadedImage.height).parent("canvasbox");
                s.image(loadedImage, 0, 0);
                loadedImage.loadPixels();

                let secretText = secretTextField.value;
                console.log("Secret message:", secretText);

                encodedImage = s.createImage(loadedImage.width, loadedImage.height);
                encodedImage.copy(loadedImage, 0, 0, loadedImage.width, loadedImage.height, 0, 0, loadedImage.width, loadedImage.height);
                encodeMessage(encodedImage, secretText);

                s.createCanvas(encodedImage.width, encodedImage.height).parent("canvasbox");
                s.image(encodedImage, 0, 0);

                // Convert encoded image to Base64
                imageFileDataURL = await encodeImageToBase64(encodedImage);

                // Upload image to Cloudinary
                imageUrl = await uploadToCloudinary(imageFileDataURL);  // Upload the image to Cloudinary
                console.log("Image URL from Cloudinary:", imageUrl);

                secretTextField.value = "";
            });
        } catch (error) {
            console.error("Error fetching or encoding the image:", error);
            alert("Failed to fetch and encode image. Please try again.");
        } finally {
            loadingSpinner.style.display = "none";
        }
    });

    decodebtn1.addEventListener("click", (e) => {
        canvasbox.innerHTML = '';
    });

    decodebtn.addEventListener("click", (e) => {
        canvasbox.innerHTML = '';
        if (decodeimage2fileinput.files && decodeimage2fileinput.files[0]) {
            s.loadImage(URL.createObjectURL(decodeimage2fileinput.files[0]), (img2) => {
                s.createCanvas(img2.width, img2.height).parent("canvasbox");
                s.image(img2, 0, 0);
                img2.loadPixels();

                let decodedMessage = decodeMessage(img2);
                secretTextField.value = decodedMessage;
            });
        } else {
            alert("Please select an image file.");
        }
    });

    sendEmailBtn.addEventListener("click", () => {
        let receiverEmail = receiverEmailInput.value;

        if (receiverEmail && imageUrl) {  // Use imageUrl (lowercase 'u')
            // Send the Cloudinary image URL through EmailJS
            let emailParams = {
                to_email: receiverEmail,
                subject: "Encoded Image with Hidden Message",
                message: `Hello! Here's an image with a hidden secret message: {{{<a href="${imageUrl}">View Image</a>}}}`, // Updated to include image URL link
            };

            emailjs.send("service_50pkjc9", "template_6ryfmzb", emailParams)  // Replace with your service ID and template ID
                .then((response) => {
                    console.log("Email sent successfully", response);
                    alert("Encoded image URL sent successfully to " + receiverEmail);
                    canvasbox.innerHTML = '';  // Clear canvas after email is sent
                    receiverEmailInput.value = '';  // Clear email field
                })
                .catch((error) => {
                    console.error("Failed to send email", error);
                    alert("Failed to send email. Please try again.");
                });
        } else {
            alert("Please ensure the email and encoded image are ready.");
        }
    });
};

// Initialize the p5.js sketch
new p5(sketch, canvasbox);

// Encoding and decoding functions remain the same...
function encodeMessage(img, message) {
    let binaryMessage = textToBinary(message) + "00000000"; // Add a null terminator
    img.loadPixels();

    let index = 0;
    for (let i = 0; i < img.pixels.length; i += 4) {
        for (let j = 0; j < 3; j++) {
            if (index < binaryMessage.length) {
                let bit = parseInt(binaryMessage[index]);
                img.pixels[i + j] = (img.pixels[i + j] & 0xFE) | bit;
                index++;
            }
        }
    }
    img.updatePixels();
}

function textToBinary(text) {
    let binaryMessage = "";
    for (let i = 0; i < text.length; i++) {
        let binaryChar = text[i].charCodeAt(0).toString(2);
        binaryMessage += "0".repeat(8 - binaryChar.length) + binaryChar;
    }
    return binaryMessage;
}

function downloadEncodedImage(img, filename) {
    let link = document.createElement("a");
    link.href = img.canvas.toDataURL();
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function decodeMessage(encodedImage) {
    let binaryMessage = "";
    encodedImage.loadPixels();

    for (let i = 0; i < encodedImage.pixels.length; i += 4) {
        for (let j = 0; j < 3; j++) {
            let bit = encodedImage.pixels[i + j] & 1;
            binaryMessage += bit;
        }
    }

    let textMessage = binaryToText(binaryMessage);
    let nullIndex = textMessage.indexOf("\u0000");
    if (nullIndex !== -1) {
        textMessage = textMessage.substring(0, nullIndex);
    }
    return textMessage;
}

function binaryToText(binaryMessage) {
    let textMessage = "";
    for (let i = 0; i < binaryMessage.length; i += 8) {
        let byte = binaryMessage.substr(i, 8);
        textMessage += String.fromCharCode(parseInt(byte, 2));
    }
    return textMessage;
}
