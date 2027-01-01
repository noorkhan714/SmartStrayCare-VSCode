# Smart Stray Care - Frontend (ITEC4145)

## Open in VS Code
1. Unzip, then in VS Code choose **File > Open Folder** and select `smart-stray-care`.
2. Install the recommended **Live Server** extension.
3. Right-click `index.html` > **Open with Live Server**. (Double-clicking `index.html` also works.)

## Demo logins (password `Demo@123`)
admin@demo.pk, user@demo.pk, rescue@demo.pk, vet@demo.pk

## Demo flow
User reports > Admin verifies and assigns > Rescue updates to "Shifted to shelter" > Admin creates the animal record
> Vet adds treatment > Admin marks ready for adoption > User requests adoption > Admin approves.

## Structure
- `*.html` pages
- `css/style.css` design
- `js/app.js` shared data, menu, chatbot; `js/pages/` one script per page
- `images/` photos (see `CREDITS.txt`), `vendor/` Bootstrap, icons, font

## Limitations (to be completed with Flask + MySQL)
Data is stored in the browser; login is not secure; chatbot, password reset and account numbers are placeholders.
