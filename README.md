# RouteGo — Bus Booking System

A standalone responsive coursework frontend based on **Project API Documentation iCD121**, section 5 (Bus Booking API) and section 19 (HTML/JavaScript/Bootstrap integration).

## Run on Windows (no npm install required)

1. Extract the ZIP.
2. Open the `RouteGo` folder in VS Code or IntelliJ IDEA and open its terminal.
3. If Node.js 18+ is installed, run:

   ```powershell
   npm start
   ```

4. Open **http://localhost:5500** in Chrome or Edge.

Alternative: double-click `start-windows.bat`, or install the VS Code Live Server extension and select "Open with Live Server" on `index.html`. Python users can also run `python -m http.server 5500 --bind 127.0.0.1` from the project folder.

Bootstrap 5.3.3 CSS and the two original AI-generated travel backgrounds are bundled locally, so the imagery works without an internet image service. The photos are illustrative and do not identify actual bus operators or routes. No npm package installation, build step, MySQL, Java or custom backend is needed. The supplied Node server only serves static source files; live data requests are sent directly from the browser to the provider.

## Choose a data source

The application starts in **Live API** mode using:
`https://projectapi.gerasim.in/api/BusBooking`

- Choose From, To and a travel date and press Search buses.
- Use **Browse operator schedules** to see dates returned for a selected vendor. Live schedules for historical dates are viewable but not bookable. The provider has duplicate location names with different IDs; select the correct IDs.
- Use **API information & help** → **Test connection** to confirm whether locations/vendors can be retrieved.
- If the result is empty, the site displays an actual empty state. It does not insert demo data into live results.
- The API catalog identifies the service as private; use live accounts and writes only with provider/coursework permission. The API may change independently.

Switch the top-right **Live API** selector to **Demo mode** to run the complete project using sample data, without touching the shared API. Demo data is created for today and the next six days when first used. Reset it from Help if the dates become old.

| Role | Username | Password |
|---|---|---|
| Customer | customer | demo123 |
| Admin | admin | demo123 |
| Vendor | vendor | demo123 |

These credentials only work in Demo mode.

## Application walkthrough

### Customer
1. Select Demo mode and sign in as `customer`.
2. Select Kandy → Colombo Fort and today's date, press Search buses.
3. Choose View seats. Select one or more available seats, enter each passenger's name, age and gender.
4. Confirm booking (no online payment). Open My tickets to inspect or print the reservation.
5. Cancel a booking. Its seat becomes available again.

### Admin
1. Sign out and sign in as `admin`, then open Operator console.
2. Dashboard shows selected operator's schedules, upcoming journeys and bookings.
3. Create, edit or delete vendors, locations, schedules; add stop addresses.
4. Select the vendor and manage booking details or cancellation.
5. To verify schedule creation, add a schedule with a future date and return to Find buses using its location IDs and date.

### Vendor
Sign in as `vendor`. The console is restricted to that operator's schedules and booking records. Operator accounts cannot use customer seat booking. The live vendor account must include a vendor ID in the login response.

## Architecture

```
index.html          Single-page shell, navigation and modal
assets/
  bootstrap.min.css Bootstrap 5 stylesheet (bundled)
  style.css         RouteGo custom responsive UI
  images/           Local AI-generated travel backgrounds (WebP)
js/
  api.js            Live fetch adapter, response wrapper, isolated demo data store
  app.js            Search, auth, seat picker, tickets, operator CRUD UI
server.js           Dependency-free local HTTP static server
tests/demo.test.js  Automated demo/API wrapper tests
```

The view and API adapter are separated. All live requests use fetch, JSON bodies when required and query parameters built with URLSearchParams. Error responses, wrapper results, empty arrays, network errors and timeouts are handled. UI text from the API is HTML-escaped.

## Endpoint mapping (live mode)

| Feature | Method and path (relative to /api/BusBooking) |
|---|---|
| Sign in / register | POST login, POST AddNewUser |
| Search stops | GET GetBusLocations |
| Operator list | GET GetBusVendors |
| Search | GET searchBus?fromLocation=…&toLocation=…&travelDate=… |
| Schedule detail | GET GetBusScheduleById?id=… |
| Seat availability | GET getBookedSeats?shceduleId=… |
| Booking creation | POST PostBusBooking |
| Booking detail / cancel | GET GetBusBooking?id=…, DELETE DeleteBusBooking?id=… |
| Vendor schedules / bookings | GET GetBusSchedules?vendorId=…, GET GetAllBusBookings?vendorId=… |
| Vendor CRUD | POST PostBusVendor, GET GetBusVendorsById, PUT PutBusVendors?id=…, DELETE DeleteBusVendor?id=… |
| Location CRUD | POST PostBusLocation, GET GetBusLocationById, PUT PutBusLocation?id=…, DELETE DeleteBusLocation?id=… |
| Stop addresses | GET getAddressByLocationId?locationid=…, POST PostBusLocationAddress |
| Schedule CRUD | POST PostBusSchedule, GET GetBusScheduleById, PUT PutBusSchedule?id=…, DELETE DeleteBusSchedule?id=… |

**Compatibility notes:** The observed provider Swagger uses the misspelled query `shceduleId` for booked seats. The booking JSON uses `BusBookingPassengers`. The provider can return raw arrays, raw objects or an ApiResponse wrapper; the frontend handles these. Observed search responses can have missing location names, vendor IDs and seat counts; the app fetches schedule details to fill those fields. The PDF lists GetAvailableRoutes, but the observed provider specification did not list it, so the app uses live locations and vendor schedules instead.

## Testing

```powershell
npm test
```

The dependency-free tests exercise demo search, login, booking, duplicate-seat rejection, cancellation, location CRUD and response-wrapper errors. The app scripts also pass Node syntax validation. Live read-only checks returned working GetBusLocations, GetBusVendors, GetBusSchedules, searchBus, GetBusScheduleById and getBookedSeats responses, but available future schedules were not found in the sampled vendor records on 20 Dec 2026. No live write requests were made during development. Browser visual/E2E automation could not run in the build environment because its Chromium executable was unavailable; follow the walkthrough above to verify the UI locally.

## Coursework limitations

- The shared backend does not document a customer's booking-list endpoint. My Tickets stores booking references created by this application in this browser, partitioned by API mode and customer ID. It does not represent all historical account bookings. If a successful booking response lacks its booking ID, the app displays a local reference and cannot automatically cancel it.
- Payment gateway, live GPS, email/SMS and production-grade server-side access controls are outside the supplied bus booking API. Printed tickets are coursework references, not payment receipts.
- The live API supplies simple credential-based auth. Client-side role checks are for navigation only and are not a production security boundary; the provider must enforce record-level authorization. Demo data and demo passwords are browser-local test data, not suitable for sensitive information.
- Do not populate the shared API with sample data or delete other users' records without permission. Use Demo mode for grading and CRUD demonstrations.

## Suggested coursework Git commits (perform after meaningful changes)

```bash
git init
git add .
git commit -m "feat: implement RouteGo bus booking frontend"
git branch -M main
```

Create a GitHub repository, set the correct remote and push. Add meaningful further commits for verified changes; do not invent prior commit history.
