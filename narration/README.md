# Heart and Bella narration for mBoox Studio 10.1

The Studio file itself is not stored here.

    python3 -I build.py mBoox-Studio-10.1.html addon.js mBoox-Studio-narration.html
    node extract.js project.json passages.json
    python3 -I narrate.py MODEL_DIR project.json passages.json narrated.json

Open `narrated.json` in the built Studio, then generate and download the book.
