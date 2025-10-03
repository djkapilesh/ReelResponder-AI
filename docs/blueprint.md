# **App Name**: ReelResponder AI

## Core Features:

- Reel Fetching and Display: Fetch reels from the Instagram Graph API based on the user's provided ACCESS_TOKEN and display them in a dashboard format with details like caption, media, likes, comments count and permalink.
- Automation Rules Definition: Allow users to create, edit, and delete automation rules (keyword and DM response message) for each reel.
- AI-Powered Rule Suggestions: Generate suggestions for automation rules using a GenAI tool, providing users with relevant keyword and response message ideas.
- Local Automation Testing: Enable users to test their automation rules locally by simulating comment input and triggering DM notifications, providing a frontend testing environment.
- Firestore Integration: Utilize Firestore to store and retrieve automation rules, associated with specific reels, for each user.
- Instagram Webhook Handling: Process incoming comment events from the Instagram Webhook, match them against the user-defined automation rules, and trigger automated DMs through the Instagram Graph API, taking care to exclude self-comments.

## Style Guidelines:

- Primary color: Deep blue (#3F51B5) to evoke a sense of trust, authority, and connection with the Meta brand. 
- Background color: Light gray (#EEEEEE) for a clean and modern aesthetic.
- Accent color: Purple (#7E57C2), for a bold UI, is used to draw attention to calls to action and AI suggestions.
- Headline font: 'Poppins' (sans-serif) for headlines and short amounts of text; Body font: 'PT Sans' (sans-serif) for longer passages.
- Use consistent and recognizable icons for actions and information display.
- Implement a clean and intuitive layout with clear visual hierarchy, ensuring ease of navigation and readability across devices.
- Incorporate subtle transitions and animations to enhance user engagement and provide feedback on actions.