\# WEATHER-AWARE TRUCK ROUTING SYSTEM

\## Backend API Documentation



\*\*Project Name:\*\* Weather-Aware Truck Routing System  

\*\*Module:\*\* Backend Development  

\*\*Backend Developer:\*\* Person 2  

\*\*Framework:\*\* Django  

\*\*Programming Language:\*\* Python  

\*\*API Type:\*\* REST-style JSON API  

\*\*Status:\*\* Core Backend Implemented and Tested



\---



\# 1. PROJECT INTRODUCTION



Weather-Aware Truck Routing System is an intelligent transportation application designed to identify safer and more reliable routes for trucks by analyzing weather conditions along different routes.



Traditional navigation systems mainly focus on distance and travel duration. However, heavy trucks may face risks due to heavy rainfall, strong winds, poor visibility, and other environmental conditions.



This system analyzes weather conditions at multiple checkpoints along alternative routes and calculates the associated risk levels.



Based on the analysis, the backend recommends a suitable route for the truck journey.



\# 2. PROJECT OBJECTIVES



The main objectives are:



1\. Generate multiple route alternatives between two locations.

2\. Identify important checkpoints along each route.

3\. Retrieve weather information for every checkpoint.

4\. Calculate weather-related transportation risks.

5\. Consider truck load weight during risk analysis.

6\. Compare alternative routes.

7\. Recommend a safer suitable route.

8\. Provide structured information to the frontend.



\# 3. TECHNOLOGIES AND TOOLS



| Technology | Purpose |

|---|---|

| Python | Backend programming |

| Django | Backend web framework |

| OSRM API | Route generation |

| Open-Meteo API | Weather information |

| SQLite | Database |

| Postman | API testing |

| VS Code | Development environment |

| Git | Version control |

| GitHub | Source code hosting |



\# 4. SYSTEM ARCHITECTURE



The system follows this processing architecture:



User Input  

↓  

Django Backend API  

↓  

OSRM Routing Service  

↓  

Alternative Route Generation  

↓  

Checkpoint Generation  

↓  

Open-Meteo Weather Service  

↓  

Weather Data Collection  

↓  

Risk Calculation Engine  

↓  

Route Recommendation Engine  

↓  

JSON Response  

↓  

Frontend Map and Dashboard



\# 5. BACKEND MODULES



\## 5.1 Configuration Module



\*\*Folder:\*\* `config/`



Responsibilities:



\- Configure the Django application.

\- Manage application settings.

\- Configure URL routing.

\- Configure ASGI and WSGI entry points.

\- Manage installed applications and middleware.



Important files:



\- settings.py

\- urls.py

\- asgi.py

\- wsgi.py



\## 5.2 Routing Module



\*\*Folder:\*\* `routing/`



Responsibilities:



\- Accept origin and destination.

\- Request alternative routes from OSRM.

\- Process route information.

\- Generate checkpoints along route geometry.

\- Calculate checkpoint arrival times.

\- Analyze weather conditions along routes.



Important files:



\- services.py

\- checkpoints.py

\- analysis.py

\- views.py

\- urls.py

\- tests.py



\## 5.3 Weather Module



\*\*Folder:\*\* `weather/`



Responsibilities:



\- Retrieve weather information from Open-Meteo.

\- Use checkpoint latitude and longitude.

\- Retrieve forecast information for estimated arrival times.

\- Handle API errors.

\- Retry failed weather requests.

\- Return structured weather information.



Important files:



\- services.py

\- tests.py



\## 5.4 Risk Engine Module



\*\*Folder:\*\* `risk\_engine/`



Responsibilities:



\- Analyze weather conditions.

\- Calculate checkpoint risk.

\- Consider truck load weight.

\- Evaluate route safety.

\- Support route recommendation.



Important files:



\- services.py

\- recommendation.py

\- tests.py



\# 6. API DOCUMENTATION



\## 6.1 Route Analysis API



\*\*Endpoint:\*\* `/api/routes/`



\*\*HTTP Method:\*\* POST



\*\*Local Development URL:\*\*



`http://127.0.0.1:8000/api/routes/`



\*\*Request Format:\*\* JSON



\*\*Response Format:\*\* JSON



\## 6.2 Request Parameters



| Parameter | Data Type | Description |

|---|---|---|

| origin | String | Starting location |

| destination | String | Destination location |

| departure\_time | String | Journey departure date and time |

| load\_weight\_lb | Number | Truck load weight in pounds |

| interval\_miles | Number | Checkpoint generation interval |



\## 6.3 Sample API Request



```json

{

&#x20; "origin": "Coimbatore",

&#x20; "destination": "Chennai",

&#x20; "departure\_time": "2026-12-18T13:00:00+05:30",

&#x20; "load\_weight\_lb": 25000,

&#x20; "interval\_miles": 25

}

```



\## 6.4 API Processing



When a request is received:



1\. The backend validates the input data.

2\. The routing service retrieves alternative routes.

3\. Route geometry is extracted.

4\. Checkpoints are generated based on the selected interval.

5\. Estimated arrival times are calculated.

6\. Weather information is retrieved for each checkpoint.

7\. Weather data is passed to the risk calculation service.

8\. Risk information is added to the checkpoint.

9\. Routes are analyzed and compared.

10\. The recommendation engine selects a suitable route.

11\. The backend returns the results in JSON format.



\# 7. ROUTE GENERATION



The system uses the OSRM Routing API to generate alternative routes.



Each route contains:



\- Route ID

\- Distance in kilometres

\- Estimated travel duration

\- Route geometry

\- Checkpoint information



\*\*Example tested route:\*\*



Origin: Coimbatore  

Destination: Chennai



Route 1 distance: 505.5 km



Route 1 duration: 385.74 minutes



Total alternative routes: 2



\# 8. CHECKPOINT GENERATION



Checkpoints are geographical locations generated along a route.



Each checkpoint contains information such as:



\- Checkpoint ID

\- Latitude

\- Longitude

\- Distance along the route

\- Estimated arrival time

\- Weather information

\- Risk information



Checkpoints allow the backend to analyze weather conditions at different locations instead of considering only the starting and ending locations.



\# 9. WEATHER INTEGRATION



The system integrates Open-Meteo to retrieve weather forecast information.



The backend uses:



\- Latitude

\- Longitude

\- Estimated arrival time



Weather information is collected for individual checkpoints.



The weather service also includes error handling and retry logic to manage temporary API failures.



If weather retrieval fails for a checkpoint, the analysis continues with the available error information rather than stopping the entire route analysis.



\# 10. RISK CALCULATION ENGINE



The risk engine evaluates weather conditions and truck load weight to calculate checkpoint risk.



The purpose is to identify potentially unsafe weather conditions during transportation.



Risk analysis is performed separately for each checkpoint.



The calculated risk information is used during route comparison and recommendation.



\# 11. ROUTE RECOMMENDATION



After analyzing alternative routes, the recommendation module compares their risk information.



The backend returns a recommended route ID when a suitable route is available.



This helps users identify a safer suitable route rather than choosing only based on distance.



\# 12. ROUTE GEOMETRY AND MAP INTEGRATION



The backend returns route geometry in coordinate format.



Example:



```json

{

&#x20; "geometry": {

&#x20;   "coordinates": \[

&#x20;     \[76.962802, 11.001675],

&#x20;     \[76.962869, 11.001639],

&#x20;     \[76.962921, 11.001582]

&#x20;   ]

&#x20; }

}

```



The coordinates are provided in longitude, latitude order.



The frontend can use these coordinates to:



\- Draw route lines on an interactive map.

\- Display alternative routes.

\- Highlight the recommended route.

\- Show checkpoint markers.

\- Display route information.



\# 13. API RESPONSE STRUCTURE



The successful API response contains:



| Field | Description |

|---|---|

| success | Indicates whether the request succeeded |

| origin | Journey starting location |

| destination | Journey destination |

| departure\_time | Departure date and time |

| load\_weight\_lb | Truck load weight |

| route\_count | Number of available routes |

| recommended\_route\_id | Recommended route identifier |

| routes | List of analyzed routes |



Each route provides distance, duration, geometry, checkpoint count, and checkpoint details.



\# 14. ERROR HANDLING AND VALIDATION



The backend handles common request and external service errors.



Examples:



\- Invalid JSON request.

\- Missing origin or destination.

\- Invalid load weight.

\- Invalid checkpoint interval.

\- Routing service failure.

\- Weather API failure.

\- Empty weather forecast.

\- Network connection issues.



Weather service failures are handled at checkpoint level so that other checkpoints and routes can continue to be analyzed.



\# 15. TESTING AND VALIDATION



Backend testing was performed using Django automated tests and Postman.



\### Automated Testing Results



\*\*Total test cases:\*\* 9



\*\*Passed:\*\* 9



\*\*Failed:\*\* 0



\*\*Result:\*\* All 9 automated tests passed successfully.



\### Testing Modules



| Module | Test Coverage |

|---|---|

| Routing | Route analysis and checkpoint functionality |

| Weather | Weather retrieval, retry and error handling |

| Risk Engine | Risk calculation and route recommendation |



\### API Testing



The route analysis API was tested using Postman.



Test locations:



\- Origin: Coimbatore

\- Destination: Chennai



Observed result:



\- API request successful.

\- Two alternative routes generated.

\- Route geometry returned.

\- Recommended route identified.



\# 16. FRONTEND INTEGRATION



The frontend application can communicate with the Django backend through the route analysis endpoint.



Frontend responsibilities include:



1\. Collecting origin and destination.

2\. Collecting departure time and truck load weight.

3\. Sending a POST request to the backend.

4\. Displaying alternative routes.

5\. Displaying route geometry on a map.

6\. Displaying checkpoint weather information.

7\. Displaying checkpoint risk information.

8\. Highlighting the recommended route.



\*\*API URL for local integration:\*\*



`http://127.0.0.1:8000/api/routes/`



The frontend and backend must be configured to communicate through the correct development URLs and CORS settings where required.



\# 17. BACKEND PROJECT STRUCTURE



```text

Weather-Aware-Truck-Routing/

|

|-- backend/

|   |

|   |-- config/

|   |   |-- settings.py

|   |   |-- urls.py

|   |   |-- asgi.py

|   |   |-- wsgi.py

|   |

|   |-- routing/

|   |   |-- services.py

|   |   |-- checkpoints.py

|   |   |-- analysis.py

|   |   |-- views.py

|   |   |-- urls.py

|   |   |-- tests.py

|   |

|   |-- weather/

|   |   |-- services.py

|   |   |-- tests.py

|   |

|   |-- risk\_engine/

|   |   |-- services.py

|   |   |-- recommendation.py

|   |   |-- tests.py

|   |

|   |-- manage.py

|   |-- API\_DOCUMENTATION.md

|

|-- .gitignore

```



\# 18. HOW TO RUN THE BACKEND



\### Step 1: Open the backend directory



```powershell

cd backend

```



\### Step 2: Activate virtual environment



```powershell

..\\venv\\Scripts\\Activate.ps1

```



\### Step 3: Start Django server



```powershell

python manage.py runserver

```



\### Step 4: Test the API



Open Postman and send a POST request to:



`http://127.0.0.1:8000/api/routes/`



Use the sample JSON request provided in Section 6.3.



\### Step 5: Run automated tests



```powershell

python manage.py test

```



\# 19. CURRENT DEVELOPMENT STATUS



| Component | Status |

|---|---|

| Django configuration | Completed |

| Route generation | Completed |

| Checkpoint generation | Completed |

| Weather integration | Completed |

| Risk calculation | Implemented |

| Route recommendation | Implemented |

| Route geometry | Implemented |

| API testing | Successful |

| Automated tests | 9 passed |

| API documentation | Prepared |

| GitHub upload | In progress |

| Frontend integration | Pending |

| Final system testing | Pending |



\# 20. FUTURE ENHANCEMENTS



Possible future improvements include:



\- Real-time traffic integration.

\- More detailed weather risk analysis.

\- Improved route safety scoring.

\- Live truck location tracking.

\- Historical weather analysis.

\- Database storage for route history.

\- Driver alerts and notifications.

\- Performance optimization for large routes.



\# 21. CONCLUSION



The Weather-Aware Truck Routing System backend provides the core functionality required for weather-based route analysis.



It integrates OSRM for route generation and Open-Meteo for weather information. The checkpoint generation, risk calculation, and route recommendation modules help evaluate alternative routes.



The backend API has been tested successfully, and all nine automated tests passed.



The completed backend is ready for the next stage of frontend integration and full-system testing.



\---



\*\*Document:\*\* Backend API Documentation  

\*\*Project:\*\* Weather-Aware Truck Routing System  

\*\*Module:\*\* Person 2 – Backend Development

