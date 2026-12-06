package com.hostel.controller;

import com.hostel.dto.SummaryResponse;
import com.hostel.model.HostelStudent;
import com.hostel.service.HostelService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/hostel-students")
@CrossOrigin(origins = "*")
public class HostelController {

    private final HostelService service;

    public HostelController(HostelService service) {
        this.service = service;
    }

    // 1. Add student
    @PostMapping
    public ResponseEntity<HostelStudent> add(@Valid @RequestBody HostelStudent student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addStudent(student));
    }

    // 2. Get all students
    @GetMapping
    public List<HostelStudent> getAll() {
        return service.getAllStudents();
    }

    // 3. Get student by id
    @GetMapping("/{id}")
    public HostelStudent getById(@PathVariable Long id) {
        return service.getStudentById(id);
    }

    // 4. Update student
    @PutMapping("/{id}")
    public HostelStudent update(@PathVariable Long id, @Valid @RequestBody HostelStudent student) {
        return service.updateStudent(id, student);
    }

    // 5. Delete student
    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        service.deleteStudent(id);
        return Map.of("message", "Student deleted successfully");
    }

    // 6. Search by name
    @GetMapping("/search")
    public List<HostelStudent> search(@RequestParam String name) {
        return service.searchByName(name);
    }

    // 7. Students in a room
    @GetMapping("/room/{roomNumber}")
    public List<HostelStudent> byRoom(@PathVariable String roomNumber) {
        return service.getByRoom(roomNumber);
    }

    // 8. Dashboard report / summary
    @GetMapping("/summary")
    public SummaryResponse summary() {
        return service.getSummary();
    }
}
