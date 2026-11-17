// import express so we can build a web server
import express from "express";

// create the express app which is the server 
const app = express();
r
// use the port render and if there isn't one goes to 3000
const port = process.env.PORT || 3000;

// serve all files in the public folder as-is.
// so when visiting it will load  public/index.html automatically
app.use(express.static("public"));

// starts the server and listen for requests on the port.
// the function runs once the server is ready and prints a message to the terminal
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});