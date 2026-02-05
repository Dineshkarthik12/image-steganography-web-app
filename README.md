# Image Steganography Web Application

A web-based application that hides secret text messages inside images using Least Significant Bit (LSB) steganography.

## Features
- Encode secret messages into images
- Decode hidden messages from encoded images
- Client-side image processing using JavaScript and p5.js
- Upload encoded images using Cloudinary
- Share stego-images via EmailJS

## Technologies Used
- HTML, CSS, JavaScript
- p5.js
- LSB Steganography
- Cloudinary
- EmailJS

## How It Works
The application modifies the least significant bits of RGB pixel values to embed binary data of the secret message, making the changes imperceptible to the human eye.

## How to Run
1. Clone the repository
2. Open `index.html` in a browser
3. Upload an image, enter a secret message, and encode/decode

## Use Case
Secure and covert communication through digital images.
