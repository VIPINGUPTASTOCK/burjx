Setup
=
For initialization of project I used - npx rn-new@next Burjx --nativewind  which basically generates a new react native , expo sdk 54 and native wind based project.

I am using Gemini Pro 3.1 as my AI Agent for developing this KYC Module
Prompts I used are 
- Uploaded the PDF and asked Gemini to generate me step by step codebase, as I already trained Gemini so much on my previous project it gives me most precious codes
- Secondly I passed color codes of Burjx logo to Gemini to generate me color theme and also asked it to generate me some default classes
- Nextly fixed some prompts to generate 5 different step screens


To Run the app
we can use emulator or real device, command is npm run start and it will generate a qr for real devices.


Notes/Output/Feedback
=
Comparison between React Native & Flutter for this particular project
-
- Flutter beats React Native in performance for real time web socket updates with its native dart streams
- Flutter beats React Native in fast ui update as it uses SKIA (its own ui rending engine)
- Flutter beats React Native in future expansion to windows and macos desktop apps
- Flutter beats React Native in app size comparison as everything needs to installed in react native but flutter comes with in built widgets