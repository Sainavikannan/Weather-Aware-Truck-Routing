# WEATHER-AWARE TRUCK ROUTING SYSTEM

## Backend API Documentation



**Project Module:** Person 2 – Backend Development  

**Backend Framework:** Django  

**Programming Language:** Python  

**Project Status:** Backend and Frontend Integration Completed



---



# 1. PROJECT INTRODUCTION



The Weather-Aware Truck Routing System is a smart transportation application that analyzes weather conditions along alternative truck routes.



The backend generates alternative routes, identifies checkpoints along each route, retrieves weather forecasts, calculates transportation risk, and recommends a suitable route.



The system considers:

- Origin and destination.

- Departure date and time.

- Truck load weight.

- Weather conditions at multiple checkpoints.

- Weather-related transportation risks.

- Alternative route distance and duration.



The React frontend communicates with the Django backend API and displays route information, weather conditions, risk levels, and recommended routes.



# 2. PROJECT OBJECTIVES



The main objectives are:



1. Generate alternative routes between two locations.

2. Identify checkpoints along each route.

3. Retrieve weather information for individual checkpoints.

4. Calculate weather-related transportation risks.

5. Consider truck load weight during risk analysis.

6. Compare alternative routes.

7. Recommend a suitable safer route.

8. Provide structured information to the frontend.

9. Display route geometry on an interactive map.

10. Display temperature, rainfall, wind speed, and weather conditions.



# 3. TECHNOLOGIES AND TOOLS



| Technology | Purpose |

|---|---|

| Python | Backend programming |

| Django 6.1.4 | Backend web framework |

| Django REST Framework | REST API development |

| Django CORS Headers | Frontend-backend communication |

| OSRM API | Alternative route generation |

| Nominatim API | Location name to coordinate conversion |

| Open-Meteo API | Weather forecast information |

| SQLite | Configured database |

| React | Frontend development |

| Leaflet | Interactive map |

| Postman | API testing |

| VS Code | Development environment |

| Git | Version control |

| GitHub | Source code hosting |



# 4. SYSTEM ARCHITECTURE



The system follows this processing architecture:



User Input



↓



React Frontend



↓



Django REST API



↓



Location Geocoding – Nominatim



↓



Alternative Route Generation – OSRM



↓



Checkpoint Generation



↓



Weather Forecast Retrieval – Open-Meteo



↓



Weather Data Collection



↓



Risk Calculation Engine



↓



Route Recommendation Engine



↓



JSON API Response



↓



React Dashboard and Leaflet Map



# 5. BACKEND MODULES



## 5.1 Configuration Module



**Folder:** `config/`



Responsibilities:



- Configure the Django application.

- Manage application settings.

- Configure URL routing.

- Configure middleware.

- Configure CORS settings.

- Manage WSGI and ASGI entry points.



Important files:



- `settings.py`

- `urls.py`

- `asgi.py`

- `wsgi.py`



## 5.2 Routing Module



**Folder:** `routing/`



Responsibilities:



- Accept origin and destination.

- Convert location names into geographic coordinates.

- Retrieve alternative routes using OSRM.

- Process route information.

- Extract route geometry.

- Generate checkpoints along route geometry.

- Calculate estimated checkpoint arrival times.

- Coordinate weather analysis for each route.



Important files:



- `services.py`

- `checkpoints.py`

- `analysis.py`

- `views.py`

- `urls.py`

- `tests.py`



The location lookup service includes retry handling and caching to reduce repeated geocoding requests.



## 5.3 Weather Module



**Folder:** `weather/`



Responsibilities:



- Retrieve weather forecasts from Open-Meteo.

- Use checkpoint latitude and longitude.

- Retrieve forecast information for estimated arrival times.

- Find the closest forecast hour.

- Retrieve temperature.

- Retrieve wind speed.

- Retrieve rainfall.

- Retrieve snowfall.

- Retrieve weather condition codes.

- Handle API failures through retry logic.



Weather response fields include:



- `temperature_c`

- `wind_mph`

- `rain_inches_per_hour`

- `snow_inches_per_hour`

- `weather_code`

- `forecast_time`



If weather retrieval fails at an individual checkpoint, the route analysis can continue with the available error information.



Important files:



- `services.py`

- `tests.py`



## 5.4 Risk Engine Module



**Folder:** `risk_engine/`



Responsibilities:



- Analyze weather conditions.

- Calculate checkpoint risk.

- Consider truck load weight.

- Evaluate route safety.

- Compare route risk information.

- Support route recommendation.



Important files:



- `services.py`

- `recommendation.py`

- `tests.py`



# 6. ROUTE ANALYSIS API



## 6.1 API Details



**Endpoint:** `/api/routes/`



**HTTP Method:** POST



**Local Development URL:**



`http://127.0.0.1:8000/api/routes/`



**Same-Wi-Fi Frontend Integration URL:**



`http://10.12.66.76:8000/api/routes/`



The same-Wi-Fi URL uses the backend laptop's current IPv4 address. It may need updating if the laptop receives a different IP address.



**Request Format:** JSON



**Response Format:** JSON



## 6.2 Request Parameters



| Parameter | Data Type | Description |

|---|---|---|

| origin | String | Starting location |

| destination | String | Destination location |

| departure_time | String | Journey departure date and time |

| load_weight_lb | Number | Truck load weight in pounds |

| interval_miles | Number | Checkpoint generation interval in miles |



The frontend accepts truck load weight in tonnes and converts it into pounds before sending the request.



## 6.3 Sample API Request



```json

{

     "origin": "Coimbatore",

     "destination": "Chennai",

     "departure_time": "2026-12-24T14:05:00+05:30",

     "load_weight_lb": 17637,

     "interval_miles": 25

}

```



## 6.4 API Processing



When a request is received:



1. The backend receives and validates the journey details.

2. Nominatim converts location names into coordinates.

3. OSRM retrieves alternative driving routes.

4. Route geometry is extracted.

5. Checkpoints are generated along each route.

6. Estimated checkpoint arrival times are calculated.

7. Open-Meteo retrieves weather information.

8. Weather data is processed for each checkpoint.

9. The risk engine calculates checkpoint risk.

10. Alternative routes are compared.

11. The recommendation engine selects a suitable route.

12. The backend returns the results in JSON format.



# 7. ROUTE GENERATION



The system uses the OSRM Routing API to generate alternative driving routes.



The routing service requests alternative routes with full route geometry.



Each route contains:



- Route ID.

- Distance in kilometres.

- Estimated travel duration in minutes.

- Route geometry.

- Checkpoint information.



**Example tested journey:**



Origin: Coimbatore  

Destination: Chennai



| Route | Distance | Duration |

|---|---:|---:|

| Route 1 | 505.5 km | 385.74 minutes |

| Route 2 | 544.4 km | Approximately 424 minutes |



Total alternative routes returned in this test: 2.



# 8. CHECKPOINT GENERATION



Checkpoints are geographical locations generated along a route.



Each checkpoint includes information such as:



- Checkpoint ID.

- Latitude.

- Longitude.

- Distance along the route.

- Estimated arrival time.

- Weather information.

- Weather error information, when applicable.

- Risk information.



The checkpoint generation process allows the backend to analyze weather conditions at different locations along the journey rather than considering only the starting and ending locations.



# 9. WEATHER INTEGRATION



The system integrates Open-Meteo to retrieve hourly weather forecast information.



The backend uses:



- Latitude.

- Longitude.

- Estimated arrival time.



The weather service retrieves:



| Weather Parameter | Backend Field | Unit |

|---|---|---|

| Temperature | `temperature_c` | Celsius |

| Wind Speed | `wind_mph` | Miles/hour |

| Rainfall | `rain_inches_per_hour` | Inches/hour |

| Snowfall | `snow_inches_per_hour` | Inches/hour |

| Weather Condition | `weather_code` | Weather code |



The service requests:



- `temperature_2m`

- `wind_speed_10m`

- `rain`

- `snowfall`

- `weather_code`



The backend identifies the closest available forecast hour for the estimated checkpoint arrival time.



The weather service also includes retry handling for temporary API failures.



# 10. RISK CALCULATION ENGINE



The risk engine evaluates weather conditions and truck load weight to calculate checkpoint risk.



The purpose is to identify potentially unsafe weather conditions during transportation.



Risk analysis is performed separately for each checkpoint.



The calculated risk information is used during route comparison and recommendation.



The frontend displays risk information associated with the analyzed routes.



# 11. ROUTE RECOMMENDATION



After analyzing alternative routes, the recommendation module compares their risk information.



The backend returns a recommended route ID when a suitable route is available.



The frontend identifies the recommended route and highlights it in the route results.



This helps users compare routes based on safety information, distance, and travel duration rather than choosing only the shortest route.



# 12. ROUTE GEOMETRY AND MAP INTEGRATION



The backend returns route geometry in GeoJSON coordinate format.



Example:



```json

{

     "geometry": {

       "coordinates": [

         [76.962802, 11.001675],

         [76.962869, 11.001639],

         [76.962921, 11.001582]

       ]

     }

}

```



The coordinates are provided in longitude, latitude order.



The React frontend converts them into the latitude-longitude format required by Leaflet.



The frontend uses route geometry to:



- Draw alternative route lines.

- Highlight the recommended route.

- Display the journey on an interactive map.

- Fit the map view to the route geometry.



Map legend:



- Green line – Recommended route.

- Blue line – Alternative route.



# 13. API RESPONSE STRUCTURE



The successful API response includes:



| Field | Description |

|---|---|

| success | Indicates whether the request succeeded |

| origin | Journey starting location |

| destination | Journey destination |

| departure_time | Departure date and time |

| load_weight_lb | Truck load weight |

| route_count | Number of available routes |

| recommended_route_id | Recommended route identifier |

| routes | List of analyzed routes |



Each route provides:



- Route ID.

- Distance.

- Duration.

- Geometry.

- Checkpoint count.

- Checkpoint details.

- Weather information.

- Risk information.

- Route risk summary, when available.



# 14. ERROR HANDLING AND VALIDATION



The backend handles common input and external service errors.



Examples:



- Invalid JSON request.

- Missing origin or destination.

- Invalid load weight.

- Invalid checkpoint interval.

- Location not found.

- Geocoding service timeout.

- Routing service failure.

- Weather API failure.

- Empty weather forecast.

- Network connection issues.



The location service includes retry and caching functionality.



The weather service retries temporary API failures.



Weather failures at individual checkpoints are handled separately so that other checkpoint and route analysis can continue where possible.



# 15. TESTING AND VALIDATION



Backend testing was performed using Django automated tests and Postman.



## 15.1 Automated Testing Results



**Total test cases:** 10



**Passed:** 10



**Failed:** 0



**Result:** All 10 automated tests passed successfully.



Command:



```powershell

python manage.py test

```



Latest verified result:



```text

Found 10 test(s).

System check identified no issues (0 silenced).

..........

----------------------------------------------------------------------

Ran 10 tests in 0.025s



OK

```



## 15.2 Testing Modules



| Module | Test Coverage |

|---|---|

| Routing | Route generation and checkpoint functionality |

| Weather | Weather retrieval, temperature, retries and error handling |

| Risk Engine | Risk calculation and route recommendation |



## 15.3 API Testing



The route analysis API was tested using Postman and the React frontend.



Test locations:



- Origin: Coimbatore

- Destination: Chennai



Observed results:



- API request successful.

- Two alternative routes generated.

- Route geometry returned.

- Checkpoint weather information retrieved.

- Recommended route identified.

- Temperature successfully returned.

- Risk information displayed.



# 16. FRONTEND INTEGRATION



The React frontend communicates with the Django backend through the route analysis endpoint.



Frontend responsibilities include:



1. Collecting origin and destination.

2. Collecting departure time.

3. Collecting truck load weight.

4. Converting tonnes into pounds.

5. Sending a POST request to the backend.

6. Displaying alternative routes.

7. Displaying route distance and duration.

8. Displaying route geometry on a Leaflet map.

9. Displaying checkpoint weather information.

10. Displaying route risk information.

11. Highlighting the recommended route.



## 16.1 Frontend and Backend URLs



React development server:



`http://localhost:5173`



Backend local URL:



`http://127.0.0.1:8000`



Backend same-Wi-Fi URL used during integration:



`http://10.12.66.76:8000`



The Django CORS configuration allows:



- `http://localhost:5173`

- `http://127.0.0.1:5173`



The backend server must be accessible from the frontend developer's laptop for same-Wi-Fi integration.



## 16.2 Frontend Integration Results



The React dashboard successfully displays:



- Journey details.

- Alternative route options.

- Recommended route.

- Distance and duration.

- Weather condition.

- Temperature.

- Rainfall.

- Wind speed.

- Weather risk information.



The map component receives route geometry and displays the recommended and alternative route lines.



# 17. BACKEND PROJECT STRUCTURE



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

|   |-- risk_engine/

|   |   |-- services.py

|   |   |-- recommendation.py

|   |   |-- tests.py

|   |

|   |-- manage.py

|   |-- API_DOCUMENTATION.md

|

|-- venv/

|

|-- .gitignore

```



# 18. HOW TO RUN THE BACKEND



## Step 1: Open the project directory



```powershell

cd C:\\Users\\sainu\\Desktop\\Weather-Aware-Truck-Routing

```



## Step 2: Open the backend directory



```powershell

cd backend

```



## Step 3: Activate the virtual environment



```powershell

..\\venv\\Scripts\\Activate.ps1

```



The terminal should display the `(venv)` prefix.



## Step 4: Start the Django backend



For local development:



```powershell

python manage.py runserver

```



For same-Wi-Fi access from another laptop:



```powershell

python manage.py runserver 0.0.0.0:8000

```



## Step 5: Test the API



Use Postman and send a POST request to:



`http://127.0.0.1:8000/api/routes/`



For another laptop on the same Wi-Fi, use the backend laptop's current IPv4 address.



## Step 6: Run automated tests



```powershell

python manage.py test

```



# 19. CURRENT DEVELOPMENT STATUS



| Component | Status |

|---|---|

| Django configuration | Completed |

| Location lookup | Implemented |

| Alternative route generation | Completed |

| Checkpoint generation | Completed |

| Weather integration | Completed |

| Temperature integration | Completed |

| Risk calculation | Implemented |

| Route recommendation | Implemented |

| Route geometry | Integrated |

| API testing | Successful |

| Automated tests | 10 passed |

| React frontend integration | Working |

| Weather dashboard | Working |

| GitHub upload | Completed |

| API documentation | Updated |



# 20. FUTURE ENHANCEMENTS



Possible future improvements include:



- Real-time traffic integration.

- More detailed weather risk analysis.

- Improved route safety scoring.

- Live truck location tracking.

- Historical weather analysis.

- Database storage for route history.

- Driver alerts and notifications.

- Production server deployment.

- Improved API performance.

- More comprehensive integration and end-to-end tests.



# 21. CONCLUSION



The Weather-Aware Truck Routing System backend provides the core functionality required for weather-based truck route analysis.



It integrates Nominatim for location lookup, OSRM for alternative route generation, and Open-Meteo for weather information.



The checkpoint generation, weather retrieval, risk calculation, and route recommendation modules help evaluate alternative transportation routes.



The Django REST API has been tested successfully. The React frontend is integrated with the backend and displays route information, weather details, risk levels, and recommendations.



All 10 automated backend tests passed successfully.



The backend implementation and frontend integration are completed for the current development stage.



---



**Document:** Backend API Documentation  

**Project:** Weather-Aware Truck Routing System  

**Module:** Person 2 – Backend Development  

**Automated Tests:** 10 Passed / 0 Failed  

**GitHub Repository:** https://github.com/Sainavikannan/Weather-Aware-Truck-Routing


