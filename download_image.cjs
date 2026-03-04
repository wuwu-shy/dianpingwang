const fs = require('fs');
const https = require('https');

const file = fs.createWriteStream("src/assets/banner.jpg");
const request = https.get("https://file.trae.ai/image/48b1116c-e408-410a-b337-14e300645c85", function(response) {
  response.pipe(file);
  file.on('finish', function() {
    file.close(() => {
        console.log("Download completed.");
    });
  });
}).on('error', function(err) {
  fs.unlink("src/assets/banner.jpg", () => {}); // Delete the file async. (But we don't check the result)
  console.error("Error downloading image: " + err.message);
});
