* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
  background: #f0f4ff;
  color: #252545;
}

header {
  background: linear-gradient(135deg, #7048e8, #00bcd4);
  color: white;
  text-align: center;
  padding: 30px 15px;
}

header h1 {
  margin: 0;
  font-size: 32px;
}

main {
  max-width: 650px;
  margin: 25px auto;
  padding: 12px;
}

.card {
  background: white;
  padding: 22px;
  margin-bottom: 20px;
  border-radius: 18px;
  box-shadow: 0 5px 20px #0001;
}

h2 {
  color: #7048e8;
}

textarea, select, input {
  display: block;
  width: 100%;
  padding: 14px;
  margin: 12px 0 18px;
  border: 1px solid #ddd;
  border-radius: 10px;
  font-size: 16px;
}

textarea {
  min-height: 120px;
  resize: vertical;
}

label {
  font-weight: bold;
}

button {
  display: block;
  width: 100%;
  padding: 15px;
  margin-top: 12px;
  border: 0;
  border-radius: 12px;
  background: #7048e8;
  color: white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

button:disabled {
  opacity: .6;
}

#status {
  background: #f0f4ff;
  padding: 15px;
  border-radius: 10px;
  line-height: 1.6;
}

#imagePreview {
  width: 100%;
  max-height: 300px;
  object-fit: contain;
  border-radius: 12px;
}

video {
  width: 100%;
  margin-top: 15px;
  border-radius: 12px;
}

a {
  display: block;
  margin-top: 15px;
  color: #7048e8;
  font-weight: bold;
}

footer {
  text-align: center;
  padding: 20px;
  color: #777;
}

[hidden] {
  display: none !important;
}

@media(max-width: 500px) {
  header h1 {
    font-size: 26px;
  }

  main {
    margin: 10px auto;
  }
  }
