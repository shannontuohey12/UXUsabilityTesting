# UX Research & Usability Testing Platform
View hosted site: https://hydra.newpaltz.edu/students/tuoheys1/rootedinsights/
### Project Overview 
Rooted Insights is a web application that helps UX designers, researchers, and developers test websites and understand how people use them. Researchers can create studies by adding a website URL, setting tasks for participants, and sharing a unique testing link. The platform then collects participant interactions and displays the results in an analytics dashboard, helping researchers identify usability issues and understand user behavior.

The goal of this project is to combine software engineering, usability testing, and accessibility design – three of my main passions. As an aspiring UX Designer/Researcher, I wanted to create something that I could imagine myself using and helping out in the design process. 

This is particularly relevant to me because I recently completed a summer internship at Canon USA where I was a UX/UI Design Intern. There, we used applications such as ContentSquare which allowed us to see data and analytics about the user’s experience on a website. However, something like ContentSquare is embedded with the business, is a major cost factor, and requires a considerable amount of traffic on the website to be accurate. This gave me the idea for this project, which makes user testing more accessible to startups and allows direct interaction with each participant. 

### System Functionality 
 This project will include two primary types of users – Researchers and Participants. 
Researchers can
- Create and manage an account 
- Create a usability study 
- Add URL of their website to test
- Add tasks for participants 
- Generate a unique URL for participants
- Monitor study participation
- View summary of usability data 
- Compare results of tasks

Participants can
- Access unique URL to test website
- Be presented with tasks from researcher 
- Give feedback

While participants are using the URL provided by the researcher, certain information will be tracked such as:
- Number of clicks
- Scroll data
- Page view data
- Task completion or abandonment 
- Participant responses to post-task questions/feedback

### Technical Architecture 

![System Architecture Diagram](images/SystemArch.png)
#### Database
SQLite, a relational database, will be used to store information. Entities include:
- Researchers
- Participant_Links
- Sessions
- Studies
- Events
- Feedback
- Study_Tasks
- Researcher_Sessions

#### Frontend
The frontend will provide separate dashboards for Researchers and Participants. For researchers, they will have a more data-driven dashboard where they can view analytics regarding their tests. There will be a section to create a new test as well. 
For participants, they will have a simple interface with tasks displayed and the embedded website to test. They will also have a feedback section for any written responses. 
- HTML/CSS/JavaScript
- React & Vite
- Figma to design screens
  
#### Backend
The backend is developed using JavaScript, Node.js, and Express.js. The Express server receives requests from the frontend, processes the logic, communicates with the database, and returns the requested information to the frontend.
The backend will be responsible for:
- Authentication and authorization
- Study management
- Task management
- Participant sessions
- Event collection
- Data processing
- Analytics calculations
- Communication with the database

### Stack
| Layer                 | Technology                                  |
| --------------------- | ------------------------------------------- |
| Researcher Frontend   | React + Vite                                |
| Participant Interface | HTML/CSS/JavaScript + injected task overlay |
| Backend               | Node.js + Express.js                        |
| API                   | REST API                                    |
| Proxy                 | Node.js / Express + `fetch()`               |
| Tracking              | Custom `tracker.js`                         |
| Database              | SQLite                                      |
| Database Library      | better-sqlite3                              |
| Authentication        | bcrypt + session tokens                     |
| Analytics             | Node.js/Express + React/Recharts            |
| Development           | VS Code, GitHub                             |

### Presentation Materials - Tri Fold

![Rooted Insights Tri Fold Poster](images/RootedInsightsPoster.jpeg)
