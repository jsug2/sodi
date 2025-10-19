document.addEventListener('DOMContentLoaded', function() {
    // Load courses from backend
    loadCourses();
    
    // Toggle guardian information
    document.getElementById('hasGuardian').addEventListener('change', function() {
        const guardianInfo = document.getElementById('guardianInfo');
        guardianInfo.classList.toggle('hidden', !this.checked);
    });

    // Add education entry
    document.getElementById('addEducation').addEventListener('click', function() {
        const educationEntries = document.getElementById('educationEntries');
        const newEntry = document.createElement('div');
        newEntry.className = 'education-entry';
        newEntry.innerHTML = `
            <hr style="margin: 15px 0;">
            <div class="form-row">
                <div class="form-group">
                    <label>Institution Name *</label>
                    <input type="text" name="institutionName[]" required>
                </div>
                
                <div class="form-group">
                    <label>Qualification *</label>
                    <input type="text" name="qualification[]" required>
                </div>
            </div>
            
            <div class="form-group">
                <label>Year Completed</label>
                <input type="number" name="yearCompleted[]" min="1950" max="2030">
            </div>
            
            <button type="button" class="btn remove-education" style="background: #e74c3c;">Remove</button>
        `;
        
        educationEntries.appendChild(newEntry);
        
        // Add remove functionality
        newEntry.querySelector('.remove-education').addEventListener('click', function() {
            educationEntries.removeChild(newEntry);
        });
    });

    // Form submission
    document.getElementById('applicationForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitApplication();
    });
});

async function loadCourses() {
    try {
        const response = await fetch('api/get_courses.php');
        const courses = await response.json();
        
        const courseSelect = document.getElementById('courseId');
        courseSelect.innerHTML = '<option value="">Select a Course</option>';
        
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course.course_id;
            option.textContent = course.course_name;
            courseSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading courses:', error);
    }
}

async function submitApplication() {
    const form = document.getElementById('applicationForm');
    const formData = new FormData(form);
    
    // Basic validation
    if (!validateForm()) {
        return;
    }

    try {
        const response = await fetch('api/submit_application.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            showSuccessMessage();
            form.reset();
            document.getElementById('guardianInfo').classList.add('hidden');
            document.getElementById('hasGuardian').checked = false;
        } else {
            alert('Error submitting application: ' + result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error submitting application. Please try again.');
    }
}

function validateForm() {
    let isValid = true;
    const errors = document.querySelectorAll('.error');
    errors.forEach(error => error.textContent = '');

    // Add your validation logic here
    const requiredFields = [
        'firstName', 'lastName', 'dateOfBirth', 'gender',
        'phone', 'address', 'city', 'emergencyContactName',
        'emergencyContactPhone', 'courseId', 'intakePeriod',
        'motivationStatement'
    ];

    requiredFields.forEach(field => {
        const element = document.getElementById(field);
        if (!element.value.trim()) {
            document.getElementById(field + 'Error').textContent = 'This field is required';
            isValid = false;
        }
    });

    // Validate email format if provided
    const email = document.getElementById('email').value;
    if (email && !isValidEmail(email)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email address';
        isValid = false;
    }

    return isValid;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showSuccessMessage() {
    const successMessage = document.getElementById('successMessage');
    successMessage.classList.remove('hidden');
    
    setTimeout(() => {
        successMessage.classList.add('hidden');
    }, 5000);
}