# Module 4 - Campus Facilities & Student Life

Owner: (write the name here)

Put all Module 4 files in this folder (and only this folder).

## What the main chatbot (Module 6, Rasa) expects from Module 4

One HTTP route:

    POST /api/module4/answer
    Request : {"question": "where is the library?", "intent": "ask_facilities"}
    Response: {"reply": "The library is at ..."}

`intent` is either `ask_facilities` or `ask_student_life`.

## Port
Module 3 uses port 5000, so run Module 4 on port 5001:

    app.run(port=5001, debug=True)

## Database
If you use MySQL, use a different database name from Module 3 (`admission_chatbot`).
