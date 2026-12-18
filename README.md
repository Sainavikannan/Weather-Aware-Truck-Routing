# 🚛 Weather-Aware Truck Routing System

### Intelligent Route Planning | Real-Time Weather Monitoring | Risk-Based Route Optimization

\<p align="center">   \<strong>Making Truck Transportation Smarter, Safer, and More Efficient\</strong> \</p>

---

## 🌟 Project Overview

The **Weather-Aware Truck Routing System** is an intelligent transportation and route optimization platform designed to help truck drivers and logistics operators identify safer and more efficient routes based on weather conditions and potential road risks.

Traditional navigation systems primarily focus on distance and travel time. However, heavy trucks face additional challenges such as severe weather, hazardous road conditions, and unexpected environmental changes.

Our system addresses these challenges by integrating route planning, weather forecasting, checkpoint-based risk analysis, and intelligent route recommendations into a single platform.

Users can enter their origin, destination, departure time, and truck load details to receive alternative routes with weather information and risk assessments.

The platform analyzes the available routes and recommends a suitable route based on calculated risk levels.

## 🎯 Project Objectives

- Develop a weather-aware truck route planning platform.
- Identify alternative routes between selected locations.
- Retrieve weather information along route checkpoints.
- Calculate potential risks using weather-related parameters.
- Recommend safer routes through intelligent risk analysis.
- Present route and weather information through an interactive dashboard.
- Improve transportation safety and decision-making.

## ✨ Key Features

### 1. 🗺️ Intelligent Route Planning

- Enter origin and destination locations.
- Generate alternative routes.
- Analyze route distance and estimated travel duration.
- Compare multiple route options.
- Identify the recommended route.

### 2. 🌦️ Weather Monitoring

- Retrieve weather information for route checkpoints.
- Monitor environmental conditions.
- Display relevant weather parameters.
- Identify weather conditions that may affect transportation.

### 3. ⚠️ Risk Assessment Engine

- Evaluate weather-related risks at checkpoints.
- Calculate risk levels using backend analysis.
- Identify potentially risky route sections.
- Present risk information for better decision-making.
- 
#### Weather Risk Classification

The system classifies weather risks using the following thresholds:

| Risk Level | Wind Speed (mph) |
|---|---:|
| Low | Below 25 |
| Moderate | 25–34 |
| High | 35–44 |
| Severe | 45–54 |
| No Travel | 55 and above |

Rainfall and snowfall thresholds are also considered during risk evaluation.

Truck load weight is included in the risk assessment to identify additional transportation safety concerns

### 4. 🚦 Smart Route Recommendation

- Compare alternative routes.
- Analyze checkpoint risk information.
- Recommend a suitable route based on calculated risk.
- Help logistics operators make informed routing decisions.

### 5. 📊 Interactive Dashboard

- Modern React-based user interface.
- Route planning interface.
- Weather monitoring section.
- Risk visualization.
- System status and settings pages.
- Organized navigation and reusable UI components.

### 6. ⚙️ Settings and System Management

- Dedicated settings interface.
- Backend API integration.
- Centralized application configuration.

### 7. ⏱️ 48-Hour Weather Forecast

- Forecast weather conditions for up to 48 hours.
- Interactive forecast timeline with 0–48 hour selection.
- Update forecast information dynamically.
- Display forecast data at multiple route checkpoints.
- Monitor forecast temperature, rainfall, and wind speed.
- Calculate weather-related risk levels for forecast checkpoints.

## 🛠️ Technology Stack

| Layer           | Technologies                                 |
| --------------- | -------------------------------------------- |
| Frontend        | React.js, JavaScript, HTML5, CSS3            |
| Build Tool      | Vite                                         |
| Backend         | Python, Django                               |
| API             | Django REST Framework / Django API endpoints |
| Routing Service | OSRM                                         |
| Weather Service | Open-Meteo                                   |
| Testing         | Django Automated Tests                       |
| Version Control | Git and GitHub                               |
| API Testing     | Postman                                      |

## 🏗️ System Architecture

flowchart TB
    U(["USER"])

    subgraph FRONTEND["FRONTEND - React + Vite"]
        UI["React Dashboard"]
        RP["Route Planning"]
        WM["Weather Monitoring"]
        RV["Route Visualization"]
    end

    subgraph BACKEND["BACKEND - Python + Django"]
        API["Django API"]
        RM["Routing Module"]
        CP["Checkpoint Generator"]
        WS["Weather Service"]
        RE["Risk Assessment Engine"]
        RA["Route Analysis & Recommendation"]
    end

    OSRM[("OSRM Routing Service")]
    METEO[("Open-Meteo Weather API")]

    U --> UI
    UI --> RP
    UI --> WM
    RP --> API
    WM --> API
    API --> RM
    RM <--> OSRM
    RM --> CP
    CP --> WS
    WS <--> METEO
    WS --> RE
    RE --> RA
    RA --> API
    API --> RV
    RV --> UI
## 📁 Project Structure

```text
Weather-Aware-Truck-Routing/
│
├── backend/
│   │
│   ├── config/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── ...
│   │
│   ├── routing/
│   │   ├── analysis.py
│   │   ├── checkpoints.py
│   │   ├── services.py
│   │   ├── tests.py
│   │   └── ...
│   │
│   ├── weather/
│   │   ├── services.py
│   │   ├── tests.py
│   │   └── ...
│   │
│   ├── risk_engine/
│   │   ├── services.py
│   │   └── ...
│   │
│   └── manage.py
│
├── frontend/
│   │
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project:

- Python 3.12 or later
- Node.js and npm
- Git
- Visual Studio Code
- Internet connection for external routing and weather services

### 1. Clone the Repository

```bash
git clone https://github.com/Sainavikannan/Weather-Aware-Truck-Routing.git
```

Navigate into the project:

```bash
cd Weather-Aware-Truck-Routing
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the backend dependencies using the project's dependency file, if provided:

```bash
pip install -r requirements.txt
```

Configure the Django secret key:

```powershell
$env:DJANGO_SECRET_KEY = "your-development-secret-key"
```

Run database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver 0.0.0.0:8000
```

Backend server:

`http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend application:

`http://localhost:5173/`

### 4. Frontend and Backend Integration

The React frontend communicates with the Django backend through API requests.

Make sure the API base URL in the frontend configuration points to the correct backend address.

For local development on one computer, use:

```text
http://127.0.0.1:8000/api/
```

For testing across two computers on the same network, configure the frontend with the backend computer's current local IP address.

Keep both development servers running while testing the complete application.

## 🔄 Application Workflow

1. The user opens the web application.
2. The user enters the origin and destination.
3. The user provides the required truck and departure details.
4. The frontend sends the route request to the Django backend.
5. The routing module retrieves alternative routes.
6. Checkpoints are generated along the available routes.
7. The weather module retrieves weather information for the checkpoints.
8. The risk engine calculates checkpoint risk.
9. The system compares the available routes.
10. The backend returns route information and its recommendation.
11. The frontend displays the results through the dashboard.

## 🧪 Testing

Automated backend tests are used to verify the application's functionality.

Run all backend tests:

```bash
python manage.py test
```

**Latest development test result:**

- Total automated tests: 10
- Passed tests: 10
- Failed tests: 0

\<pre> System check identified no issues.  .......... Ran 10 tests  OK \</pre>

## 🌐 External Services

| Service    | Purpose                                 |
| ---------- | --------------------------------------- |
| OSRM       | Route generation and alternative routes |
| Open-Meteo | Weather information and forecasts       |

These services provide external data used by the routing and weather modules.

## 🌐 Live Deployment

**Frontend Application:**

https://weather-truck-routing-frontend-qgw9.onrender.com

**Backend API:**

https://weather-truck-routing-api-sainu.onrender.com

## 🎥 Project Demonstration

**Loom Video Demo:**

https://www.loom.com/share/4982fd37d171410fb8e9afcde40b897c

## 💡 Real-World Applications

- Logistics and transportation companies.
- Long-distance truck operators.
- Supply chain management.
- Fleet management systems.
- Weather-sensitive transportation planning.
- Transportation safety analysis.

## 🔮 Future Enhancements

- AI/ML-based road risk prediction.
- Live traffic integration.
- Real-time vehicle tracking.
- Accident-prone zone identification.
- Advanced route optimization using multiple parameters.
- Historical weather data analysis.
- Fuel consumption and cost estimation.
- Mobile application for truck drivers.
- Driver alerts for hazardous weather conditions.

## 👩‍💻 Development Team

This project is developed collaboratively with separate frontend and backend responsibilities.

**Backend Development**

- Django backend development.
- Route analysis and checkpoint generation.
- Weather service integration.
- Risk calculation and route recommendation.
- API development and automated testing.

**Frontend Development**

- React application development.
- Dashboard and user interface.
- Route planning pages.
- Weather and risk information presentation.
- Frontend-backend API integration.

## 📌 Project Information

| Detail | Information |
|---|---|
| Project Name | Weather-Aware Truck Routing System |
| Domain | Transportation and Logistics |
| Project Type | Full-Stack Web Application |
| Frontend | React.js |
| Backend | Python Django |
| Routing | OSRM |
| Weather | Open-Meteo |
| Deployment | Render |
| Repository | GitHub |
| Demo | Loom |

## 📸 Project Screenshots

### 1. Dashboard
<img src="screenshots/Dashboard%20page.png" width="80%">

### 2. Route Planning
<img src="screenshots/Route%20Planning%20page.png" width="80%">

### 3. Route Search Results
<img src="screenshots/Route%20Search%20Results.png" width="80%">

### 4. Weather Monitoring
<img src="screenshots/Weather%20Monitoring%20page.png" width="80%">

### 5. Risk Analysis
<img src="screenshots/Risk%20Analysis.png" width="80%">

### 6. Route Map
<img src="screenshots/Route%20Map.png" width="80%">

### 7. Settings
<img src="screenshots/Settings%20page.png" width="80%">

### 8. Backend API Response
<img src="screenshots/Backend%20API%20response.png" width="80%">


## 📜 License

This project is developed for educational and academic purposes.

---

\<p align="center">
&#x20; \<strong>🚛 Weather-Aware Truck Routing System\</strong>
&#x20; \<br/>
&#x20; \<em>Smarter Routes. Safer Journeys. Better Decisions.\</em>
\</p>
