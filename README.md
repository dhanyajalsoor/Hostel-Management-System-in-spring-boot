<img width="1772" height="420" alt="StudentList" src="https://github.com/user-attachments/assets/6ee3a2d9-4192-4bab-9db3-d04fe586f7b0" />
<img width="1724" height="694" alt="RestAPI" src="https://github.com/user-attachments/assets/2a03d4b6-795b-41c8-a8e8-9fd599eabc73" />
<img width="1684" height="882" alt="PUT-method" src="https://github.com/user-attachments/assets/9ba50e9d-50eb-4199-b690-874975d88cc3" />
<img width="1755" height="881" alt="DashBoard" src="https://github.com/user-attachments/assets/69aa00d8-9c12-49e2-b709-914d508461dd" />





Hostel Management System
A web-based Hostel Management System built using Java 21, Spring Boot 3.5.0, Spring Data JPA, MySQL, HTML, CSS, JavaScript and Bootstrap 5.

The application provides a dashboard and REST API in the same Spring Boot project. It is used to register hostel students, manage room details, track fees and view summary information.
1. Main Features
- Dashboard showing total students, total hostel fees, fees collected and pending fees.
- Add, view, update and delete student records.
- Search students by name.
- View students by room number.
- View a dashboard summary through the REST API.
- Student-name validation: English letters with single spaces between name parts.
- Room-number selection from the supported room list.
- Fee values are validated as non-negative.
- Pending fees are calculated by the backend:
  Pending Fees = Total Fees - Fees Paid
2. Technologies Used
Technology	Purpose
Java 21	Programming language
Spring Boot 3.5.0	Backend application
Spring Web	REST API
Spring Data JPA	Database operations
Hibernate	ORM
MySQL 8	Main database
H2 Database	Optional in-memory database
HTML5, CSS3, JavaScript	Frontend
Bootstrap 5	Dashboard styling
Maven	Project and dependency management


3. Project Structure
Hostel_Management_System/
├── src/
│   ├── main/
│   │   ├── java/com/hostel/
│   │   │   ├── controller/       # REST API controller
│   │   │   ├── dto/              # Response DTO classes
│   │   │   ├── exception/        # Exception handling
│   │   │   ├── model/            # Student entity
│   │   │   ├── repository/       # JPA repository
│   │   │   ├── service/          # Business logic
│   │   │   └── HostelManagementSystemApplication.java
│   │   └── resources/
│   │       ├── static/           # Dashboard, API guide, CSS and JavaScript
│   │       ├── application.properties
│   │       └── application-h2.properties
│   └── test/
├── pom.xml
└── README.md
4. Requirements
Install the following before running the project:
1. JDK 21.
2. Maven (or use the Maven wrapper if one is available in your project).
3. MySQL Server 8 for the MySQL configuration.
4. Eclipse IDE or Spring Tool Suite (STS), optional.
Check Java and Maven versions:
java -version
mvn -version
5. Database Configuration (MySQL)
The default database configuration is in:

src/main/resources/application.properties

Current settings:
spring.datasource.url=jdbc:mysql://localhost:3306/hostel_management_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD:password}
spring.jpa.hibernate.ddl-auto=update
Setup
1. Start the MySQL server.
2. Open application.properties.
3. Set the MySQL username and password to match your local MySQL installation.
4. The application is configured to create the hostel_management_db database if it does not already exist.
5. Start the application.
You can also provide credentials through environment variables:
- DB_USERNAME
- DB_PASSWORD
Important: The configured fallback password is password. Change it if your local MySQL root account uses a different password. Do not use development credentials in a production deployment.
6. Run the Project in Eclipse / Spring Tool Suite
1. Extract the project ZIP file.
2. Open Eclipse or Spring Tool Suite.
3. Select File → Import.
4. Select Maven → Existing Maven Projects.
5. Browse to the extracted Hostel_Management_System folder.
6. Select the project and click Finish.
7. Wait for Maven dependencies to download.
8. Open HostelManagementSystemApplication.java.
9. Right-click the file and select Run As → Java Application or Spring Boot App.
10. Wait until the application starts successfully.
Open the dashboard in your browser:

http://localhost:8080/

Open the API guide:

http://localhost:8080/api-guide.html

Do not open index.html directly from the file system. Run the Spring Boot application and use the localhost URL.
7. Run from the Terminal
Open a terminal in the project folder (the folder containing pom.xml) and execute:
mvn clean install
mvn spring-boot:run
Then open:

http://localhost:8080/
8. Run Without MySQL (H2 Database)
An H2 in-memory database configuration is included.

Run this command from the project folder:
mvn spring-boot:run -Dspring-boot.run.profiles=h2
The H2 database is temporary. Its data is cleared when the application stops.
9. REST API Endpoints
Base URL:

http://localhost:8080/api/v1/hostel-students
Method	Endpoint	Description
POST	/	Add a student
GET	/	Get all students
GET	/{id}	Get a student by ID
PUT	/{id}	Update a student
DELETE	/{id}	Delete a student
GET	/search?name=Dhanya	Search students by name
GET	/room/{roomNumber}	Get students in a room
GET	/summary	Get dashboard summary


Example: Add a Student
Request:
POST http://localhost:8080/api/v1/hostel-students
Content-Type: application/json
JSON body:
{
  "studentName": "Dhanya Shree",
  "roomNumber": "101",
  "admissionDate": "2026-12-05",
  "totalFees": 50000.00,
  "feesPaid": 20000.00
}
The backend calculates pendingFees as 30000.00. You do not need to calculate or send the pending amount yourself.
Example Requests
GET http://localhost:8080/api/v1/hostel-students
GET http://localhost:8080/api/v1/hostel-students/1
GET http://localhost:8080/api/v1/hostel-students/search?name=Dhanya
GET http://localhost:8080/api/v1/hostel-students/room/101
GET http://localhost:8080/api/v1/hostel-students/summary
To update a student, send a PUT request to /api/v1/hostel-students/{id} with the student JSON body. To delete a student, send a DELETE request to the same URL.
10. Validation Rules
- Student name is required.
- Student name accepts English letters and single spaces between name parts.
- Room number is required and must be one of: 101–`110` or 201–`210`.
- Admission date is required.
- Total fees and fees paid are required and cannot be negative.
- Pending fees are calculated by the backend using total fees minus fees paid.
11. Common Problems
MySQL access denied
- Check that MySQL is running.
- Check the username and password in application.properties.
- If needed, set DB_USERNAME and DB_PASSWORD.
Unknown database
- Confirm the database URL is correct.
- Confirm the MySQL user has permission to create or access the database.
- You can create it manually in MySQL:
CREATE DATABASE hostel_management_db;
Port 8080 is already in use
- Stop the other application using port 8080, or change server.port in application.properties.
- Use the matching port in your browser URL.
Dashboard does not load
- Confirm the Spring Boot application started without errors.
- Open http://localhost:8080/ rather than opening the HTML file directly.
- Check the browser console and application log for errors.
12. Author / Project Information
Project: Hostel Management System
Project Type: Spring Boot REST API with Web Dashboard
Purpose: Student record management, room allocation details and hostel fee tracking.
https://hostel-management-system-03bv.onrender.com
