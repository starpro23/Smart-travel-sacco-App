// admin.js - SmartSacco Admin Dashboard Functionality

// Database simulation using localStorage
const DB_KEYS = {
    VEHICLES: 'smartSacco_vehicles',
    STAFF: 'smartSacco_staff',
    ROUTES: 'smartSacco_routes',
    COMPLAINTS: 'smartSacco_complaints'
};

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', function() {
    initDashboard();
    setupEventListeners();
    loadDashboardData();
    setupRealTimeUpdates();
});

// Initialize dashboard components
function initDashboard() {
    console.log('SmartSacco Admin Dashboard initialized');
    
    // Set current date
    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('current-date').textContent = currentDate;
    
    // Initialize database if empty
    initDatabase();
    
    // Show overview section by default
    showSection('overview');
}

// Initialize database with sample data
function initDatabase() {
    if (!localStorage.getItem(DB_KEYS.VEHICLES)) {
        const sampleVehicles = [
            { id: 1, regNumber: 'KAA 123A', type: '14-seater', insurance: 'Valid', capacity: 14, driver: 'John Mwangi' },
            { id: 2, regNumber: 'KBB 456B', type: '33-seater', insurance: 'Expiring Soon', capacity: 33, driver: 'Mary Wanjiku' },
            { id: 3, regNumber: 'KCC 789C', type: '14-seater', insurance: 'Valid', capacity: 14, driver: 'Peter Otieno' }
        ];
        localStorage.setItem(DB_KEYS.VEHICLES, JSON.stringify(sampleVehicles));
    }
    
    if (!localStorage.getItem(DB_KEYS.STAFF)) {
        const sampleStaff = [
            { id: 1, name: 'John Mwangi', idNumber: '12345678', contact: '0723456789', role: 'Driver', license: 'DL12345 (Valid)', vehicle: 'KAA 123A', startDate: '2020-01-15' },
            { id: 2, name: 'Mary Wanjiku', idNumber: '87654321', contact: '0723456789', role: 'Driver', license: 'DL67890 (Expiring)', vehicle: 'KBB 456B', startDate: '2019-06-10' },
            { id: 3, name: 'Peter Otieno', idNumber: '11223344', contact: '0701234567', role: 'Driver', license: 'DL54321 (Valid)', vehicle: 'KCC 789C', startDate: '2021-03-22' }
        ];
        localStorage.setItem(DB_KEYS.STAFF, JSON.stringify(sampleStaff));
    }
    
    if (!localStorage.getItem(DB_KEYS.ROUTES)) {
        const sampleRoutes = [
            { id: 1, name: 'Nairobi - Thika', number: '001', stops: 5, distance: 40, fare: 'Ksh 100', vehicles: 3, trips: 12 },
            { id: 2, name: 'Nairobi - Kiambu', number: '002', stops: 6, distance: 30, fare: 'Ksh 80', vehicles: 2, trips: 10 },
            { id: 3, name: 'Nairobi - Ruiru', number: '003', stops: 6, distance: 35, fare: 'Ksh 90', vehicles: 4, trips: 15 }
        ];
        localStorage.setItem(DB_KEYS.ROUTES, JSON.stringify(sampleRoutes));
    }
    
    if (!localStorage.getItem(DB_KEYS.COMPLAINTS)) {
        const sampleComplaints = [
            { id: 1, complaint: 'Bus was late by 30 minutes', category: 'Delay', status: 'Pending', passenger: 'Anonymous', date: new Date().toISOString().split('T')[0] },
            { id: 2, complaint: 'Driver was rude', category: 'Rudeness', status: 'Resolved', passenger: 'Jane W.', date: '2023-10-20' },
            { id: 3, complaint: 'Overcharged fare', category: 'Overcharging', status: 'Pending', passenger: 'Anonymous', date: new Date().toISOString().split('T')[0] }
        ];
        localStorage.setItem(DB_KEYS.COMPLAINTS, JSON.stringify(sampleComplaints));
    }
}

// Set up all event listeners
function setupEventListeners() {
    // Navigation buttons
    const navButtons = document.querySelectorAll('.nav-bar button');
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });
    
    // Add vehicle button
    document.getElementById('add-vehicle-btn').addEventListener('click', function() {
        showPopupForm('Add New Vehicle', getVehicleFormFields(), 'addVehicle');
    });
    
    // Add staff button
    document.getElementById('add-staff-btn').addEventListener('click', function() {
        showPopupForm('Add Staff Member', getStaffFormFields(), 'addStaff');
    });
    
    // Add route button
    document.getElementById('add-route-btn').addEventListener('click', function() {
        showPopupForm('Add New Route', getRouteFormFields(), 'addRoute');
    });
    
    // Resolve all complaints button
    document.getElementById('resolve-all-btn').addEventListener('click', function() {
        resolveAllComplaints();
    });
    
    // Refresh button
    document.getElementById('refresh-btn').addEventListener('click', function() {
        loadDashboardData();
        showNotification('Data refreshed successfully!', 'success');
    });
    
    // Export buttons
    const exportButtons = document.querySelectorAll('.export-btn');
    exportButtons.forEach(button => {
        button.addEventListener('click', function() {
            const format = this.getAttribute('data-format');
            handleExport(format);
        });
    });
    
    // Popup buttons
    document.getElementById('close-popup').addEventListener('click', hidePopupForm);
    document.getElementById('cancel-btn').addEventListener('click', hidePopupForm);
    document.getElementById('close-confirm').addEventListener('click', hideConfirmation);
    document.getElementById('confirm-no').addEventListener('click', hideConfirmation);
    
    // Form submission
    document.getElementById('dynamic-form').addEventListener('submit', handleFormSubmit);
}

// Show a specific section
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show the selected section
    document.getElementById(`${sectionId}-section`).classList.add('active');
    
    // Update active nav button
    const navButtons = document.querySelectorAll('.nav-bar button');
    navButtons.forEach(button => {
        button.classList.remove('active');
        if (button.getAttribute('data-section') === sectionId) {
            button.classList.add('active');
        }
    });
    
    // Load section-specific data
    if (sectionId === 'vehicles') {
        loadVehicleData();
    } else if (sectionId === 'staff') {
        loadStaffData();
    } else if (sectionId === 'routes') {
        loadRouteData();
    } else if (sectionId === 'complaints') {
        loadComplaintData();
    }
}

// Load all dashboard data
function loadDashboardData() {
    loadVehicleData();
    loadStaffData();
    loadRouteData();
    loadComplaintData();
    updateDashboardMetrics();
}

// Load vehicle data into table
function loadVehicleData() {
    const vehicles = JSON.parse(localStorage.getItem(DB_KEYS.VEHICLES) || '[]');
    const tableBody = document.getElementById('vehicle-table-body');
    tableBody.innerHTML = '';
    
    vehicles.forEach(vehicle => {
        const row = document.createElement('tr');
        
        // Determine status class
        let statusClass = 'status-valid';
        if (vehicle.insurance.includes('Expiring')) statusClass = 'status-expiring';
        if (vehicle.insurance.includes('Expired')) statusClass = 'status-expired';
        
        row.innerHTML = `
            <td>${vehicle.regNumber}</td>
            <td>${vehicle.type}</td>
            <td class="${statusClass}">${vehicle.insurance}</td>
            <td>${vehicle.capacity}</td>
            <td>${vehicle.driver}</td>
            <td><button class="btn btn-view action-btn view-gps" data-id="${vehicle.id}"><i class="fas fa-map-marker-alt"></i> View</button></td>
            <td class="action-buttons">
                <button class="btn btn-edit action-btn edit-item" data-type="vehicle" data-id="${vehicle.id}"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn btn-delete action-btn delete-item" data-type="vehicle" data-id="${vehicle.id}"><i class="fas fa-trash"></i> Delete</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to action buttons
    addActionListeners();
}

// Load staff data into table
function loadStaffData() {
    const staff = JSON.parse(localStorage.getItem(DB_KEYS.STAFF) || '[]');
    const tableBody = document.getElementById('staff-table-body');
    tableBody.innerHTML = '';
    
    staff.forEach(person => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${person.name}</td>
            <td>${person.idNumber}</td>
            <td>${person.contact}</td>
            <td>${person.role}</td>
            <td>${person.license}</td>
            <td>${person.vehicle}</td>
            <td>${person.startDate}</td>
            <td class="action-buttons">
                <button class="btn btn-edit action-btn edit-item" data-type="staff" data-id="${person.id}"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn btn-delete action-btn delete-item" data-type="staff" data-id="${person.id}"><i class="fas fa-trash"></i> Delete</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to action buttons
    addActionListeners();
}

// Load route data into table
function loadRouteData() {
    const routes = JSON.parse(localStorage.getItem(DB_KEYS.ROUTES) || '[]');
    const tableBody = document.getElementById('route-table-body');
    tableBody.innerHTML = '';
    
    routes.forEach(route => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${route.name}</td>
            <td>${route.number}</td>
            <td>${route.stops}</td>
            <td>${route.distance}</td>
            <td>${route.fare}</td>
            <td>${route.vehicles}</td>
            <td>${route.trips}</td>
            <td class="action-buttons">
                <button class="btn btn-edit action-btn edit-item" data-type="route" data-id="${route.id}"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn btn-delete action-btn delete-item" data-type="route" data-id="${route.id}"><i class="fas fa-trash"></i> Delete</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to action buttons
    addActionListeners();
}

// Load complaint data into table
function loadComplaintData() {
    const complaints = JSON.parse(localStorage.getItem(DB_KEYS.COMPLAINTS) || '[]');
    const tableBody = document.getElementById('complaint-table-body');
    tableBody.innerHTML = '';
    
    complaints.forEach(complaint => {
        const row = document.createElement('tr');
        
        // Determine status class
        const statusClass = complaint.status === 'Resolved' ? 'status-resolved' : 'status-pending';
        
        row.innerHTML = `
            <td>${complaint.complaint}</td>
            <td>${complaint.category}</td>
            <td class="${statusClass}">${complaint.status}</td>
            <td>${complaint.passenger}</td>
            <td>${complaint.date}</td>
            <td class="action-buttons">
                <button class="btn btn-view action-btn view-complaint" data-id="${complaint.id}"><i class="fas fa-eye"></i> View</button>
                ${complaint.status !== 'Resolved' ? 
                    `<button class="btn btn-edit action-btn resolve-complaint" data-id="${complaint.id}"><i class="fas fa-check"></i> Resolve</button>` : ''}
                <button class="btn btn-delete action-btn delete-item" data-type="complaint" data-id="${complaint.id}"><i class="fas fa-trash"></i> Delete</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to action buttons
    addActionListeners();
}

// Add event listeners to action buttons
function addActionListeners() {
    // Edit buttons
    document.querySelectorAll('.edit-item').forEach(button => {
        button.addEventListener('click', function() {
            const type = this.getAttribute('data-type');
            const id = parseInt(this.getAttribute('data-id'));
            editItem(type, id);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-item').forEach(button => {
        button.addEventListener('click', function() {
            const type = this.getAttribute('data-type');
            const id = parseInt(this.getAttribute('data-id'));
            confirmDelete(type, id);
        });
    });
    
    // View GPS buttons
    document.querySelectorAll('.view-gps').forEach(button => {
        button.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            viewGPS(id);
        });
    });
    
    // View complaint buttons
    document.querySelectorAll('.view-complaint').forEach(button => {
        button.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            viewComplaint(id);
        });
    });
    
    // Resolve complaint buttons
    document.querySelectorAll('.resolve-complaint').forEach(button => {
        button.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            resolveComplaint(id);
        });
    });
}

// Update dashboard metrics
function updateDashboardMetrics() {
    const vehicles = JSON.parse(localStorage.getItem(DB_KEYS.VEHICLES) || '[]');
    const staff = JSON.parse(localStorage.getItem(DB_KEYS.STAFF) || '[]');
    const complaints = JSON.parse(localStorage.getItem(DB_KEYS.COMPLAINTS) || '[]');
    
    // Count drivers
    const drivers = staff.filter(person => person.role === 'Driver').length;
    
    // Count today's complaints
    const today = new Date().toISOString().split('T')[0];
    const todaysComplaints = complaints.filter(c => c.date === today).length;
    
    // Update the UI
    document.getElementById('active-vehicles').textContent = vehicles.length;
    document.getElementById('total-drivers').textContent = drivers;
    document.getElementById('complaints-today').textContent = todaysComplaints;
    
    // Randomize completed trips (for demo purposes)
    document.getElementById('completed-trips').textContent = Math.floor(Math.random() * 50) + 80;
}

// Set up real-time updates
function setupRealTimeUpdates() {
    // Update metrics every 30 seconds
    setInterval(updateDashboardMetrics, 30000);
}

// Show popup form with dynamic fields
function showPopupForm(title, fields, action, data = null) {
    const popup = document.getElementById('popup-form');
    const popupTitle = document.getElementById('popup-title');
    const formFields = document.getElementById('form-fields');
    const submitBtn = document.getElementById('submit-btn');
    
    // Set title and button text based on action
    popupTitle.textContent = title;
    submitBtn.textContent = data ? 'Update' : 'Add';
    submitBtn.dataset.action = action;
    if (data) submitBtn.dataset.id = data.id;
    
    // Clear previous fields
    formFields.innerHTML = '';
    
    // Add new fields
    fields.forEach(field => {
        const fieldDiv = document.createElement('div');
        fieldDiv.className = 'form-field';
        
        const label = document.createElement('label');
        label.textContent = field.label;
        label.htmlFor = field.id;
        
        let input;
        if (field.type === 'select') {
            input = document.createElement('select');
            input.id = field.id;
            input.name = field.id;
            input.required = field.required || false;
            
            field.options.forEach(option => {
                const optionElement = document.createElement('option');
                optionElement.value = option.value;
                optionElement.textContent = option.text;
                if (data && data[field.id] === option.value) {
                    optionElement.selected = true;
                }
                input.appendChild(optionElement);
            });
        } else {
            input = document.createElement('input');
            input.type = field.type;
            input.id = field.id;
            input.name = field.id;
            input.placeholder = field.placeholder || '';
            input.required = field.required || false;
            
            if (data && data[field.id]) {
                input.value = data[field.id];
            }
        }
        
        fieldDiv.appendChild(label);
        fieldDiv.appendChild(input);
        formFields.appendChild(fieldDiv);
    });
    
    // Show the popup
    popup.classList.add('active');
}

// Hide popup form
function hidePopupForm() {
    const popup = document.getElementById('popup-form');
    popup.classList.remove('active');
}

// Handle form submission
function handleFormSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const action = document.getElementById('submit-btn').dataset.action;
    const id = document.getElementById('submit-btn').dataset.id;
    
    // Convert form data to object
    const data = {};
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    // Process based on action type
    switch(action) {
        case 'addVehicle':
            addVehicle(data);
            break;
        case 'editVehicle':
            editVehicle(id, data);
            break;
        case 'addStaff':
            addStaff(data);
            break;
        case 'editStaff':
            editStaff(id, data);
            break;
        case 'addRoute':
            addRoute(data);
            break;
        case 'editRoute':
            editRoute(id, data);
            break;
        default:
            console.error('Unknown form action:', action);
    }
    
    // Hide the popup
    hidePopupForm();
}

// Define form fields for adding a vehicle
function getVehicleFormFields() {
    return [
        {
            id: 'regNumber',
            type: 'text',
            label: 'Registration Number',
            placeholder: 'e.g., KAA 123A',
            required: true
        },
        {
            id: 'type',
            type: 'select',
            label: 'Vehicle Type',
            options: [
                { value: '14-seater', text: '14-seater' },
                { value: '33-seater', text: '33-seater' },
                { value: 'other', text: 'Other' }
            ],
            required: true
        },
        {
            id: 'insurance',
            type: 'select',
            label: 'Insurance Status',
            options: [
                { value: 'Valid', text: 'Valid' },
                { value: 'Expiring Soon', text: 'Expiring Soon' },
                { value: 'Expired', text: 'Expired' }
            ],
            required: true
        },
        {
            id: 'capacity',
            type: 'number',
            label: 'Seating Capacity',
            placeholder: 'e.g., 14',
            required: true
        },
        {
            id: 'driver',
            type: 'text',
            label: 'Assigned Driver',
            placeholder: 'Driver name',
            required: false
        }
    ];
}

// Define form fields for adding staff
function getStaffFormFields() {
    return [
        {
            id: 'name',
            type: 'text',
            label: 'Full Name',
            placeholder: 'e.g., John Mwangi',
            required: true
        },
        {
            id: 'idNumber',
            type: 'text',
            label: 'ID Number',
            placeholder: 'e.g., 12345678',
            required: true
        },
        {
            id: 'contact',
            type: 'tel',
            label: 'Contact Info',
            placeholder: 'e.g., 0723456789',
            required: true
        },
        {
            id: 'role',
            type: 'select',
            label: 'Role',
            options: [
                { value: 'Driver', text: 'Driver' },
                { value: 'Conductor', text: 'Conductor' },
                { value: 'Administrator', text: 'Administrator' }
            ],
            required: true
        },
        {
            id: 'license',
            type: 'text',
            label: 'License Number',
            placeholder: 'e.g., DL12345',
            required: false
        },
        {
            id: 'vehicle',
            type: 'text',
            label: 'Assigned Vehicle',
            placeholder: 'e.g., KAA 123A',
            required: false
        },
        {
            id: 'startDate',
            type: 'date',
            label: 'Start Date',
            required: true
        }
    ];
}

// Define form fields for adding a route
function getRouteFormFields() {
    return [
        {
            id: 'name',
            type: 'text',
            label: 'Route Name',
            placeholder: 'e.g., Nairobi - Thika',
            required: true
        },
        {
            id: 'number',
            type: 'text',
            label: 'Route Number',
            placeholder: 'e.g., 001',
            required: true
        },
        {
            id: 'stops',
            type: 'number',
            label: 'Number of Stops',
            placeholder: 'e.g., 5',
            required: true
        },
        {
            id: 'distance',
            type: 'number',
            label: 'Distance (km)',
            placeholder: 'e.g., 40',
            required: true
        },
        {
            id: 'fare',
            type: 'text',
            label: 'Fare per Stop/Zone',
            placeholder: 'e.g., Ksh 100',
            required: true
        },
        {
            id: 'vehicles',
            type: 'number',
            label: 'Assigned Vehicles',
            placeholder: 'e.g., 3',
            required: true
        },
        {
            id: 'trips',
            type: 'number',
            label: 'Daily Trips',
            placeholder: 'e.g., 12',
            required: true
        }
    ];
}

// Add a new vehicle
function addVehicle(data) {
    const vehicles = JSON.parse(localStorage.getItem(DB_KEYS.VEHICLES) || '[]');
    const newId = vehicles.length > 0 ? Math.max(...vehicles.map(v => v.id)) + 1 : 1;
    
    vehicles.push({
        id: newId,
        regNumber: data.regNumber,
        type: data.type,
        insurance: data.insurance,
        capacity: parseInt(data.capacity),
        driver: data.driver || 'Unassigned'
    });
    
    localStorage.setItem(DB_KEYS.VEHICLES, JSON.stringify(vehicles));
    loadVehicleData();
    updateDashboardMetrics();
    showNotification('Vehicle added successfully!', 'success');
}

// Edit a vehicle
function editVehicle(id, data) {
    const vehicles = JSON.parse(localStorage.getItem(DB_KEYS.VEHICLES) || '[]');
    const index = vehicles.findIndex(v => v.id === parseInt(id));
    
    if (index !== -1) {
        vehicles[index] = {
            id: parseInt(id),
            regNumber: data.regNumber,
            type: data.type,
            insurance: data.insurance,
            capacity: parseInt(data.capacity),
            driver: data.driver || 'Unassigned'
        };
        
        localStorage.setItem(DB_KEYS.VEHICLES, JSON.stringify(vehicles));
        loadVehicleData();
        showNotification('Vehicle updated successfully!', 'success');
    }
}

// Add a new staff member
function addStaff(data) {
    const staff = JSON.parse(localStorage.getItem(DB_KEYS.STAFF) || '[]');
    const newId = staff.length > 0 ? Math.max(...staff.map(s => s.id)) + 1 : 1;
    
    staff.push({
        id: newId,
        name: data.name,
        idNumber: data.idNumber,
        contact: data.contact,
        role: data.role,
        license: data.license ? `${data.license} (Valid)` : 'N/A',
        vehicle: data.vehicle || 'Unassigned',
        startDate: data.startDate
    });
    
    localStorage.setItem(DB_KEYS.STAFF, JSON.stringify(staff));
    loadStaffData();
    updateDashboardMetrics();
    showNotification('Staff member added successfully!', 'success');
}

// Edit a staff member
function editStaff(id, data) {
    const staff = JSON.parse(localStorage.getItem(DB_KEYS.STAFF) || '[]');
    const index = staff.findIndex(s => s.id === parseInt(id));
    
    if (index !== -1) {
        staff[index] = {
            id: parseInt(id),
            name: data.name,
            idNumber: data.idNumber,
            contact: data.contact,
            role: data.role,
            license: data.license ? `${data.license} (Valid)` : 'N/A',
            vehicle: data.vehicle || 'Unassigned',
            startDate: data.startDate
        };
        
        localStorage.setItem(DB_KEYS.STAFF, JSON.stringify(staff));
        loadStaffData();
        showNotification('Staff member updated successfully!', 'success');
    }
}

// Add a new route
function addRoute(data) {
    const routes = JSON.parse(localStorage.getItem(DB_KEYS.ROUTES) || '[]');
    const newId = routes.length > 0 ? Math.max(...routes.map(r => r.id)) + 1 : 1;
    
    routes.push({
        id: newId,
        name: data.name,
        number: data.number,
        stops: parseInt(data.stops),
        distance: parseInt(data.distance),
        fare: data.fare,
        vehicles: parseInt(data.vehicles),
        trips: parseInt(data.trips)
    });
    
    localStorage.setItem(DB_KEYS.ROUTES, JSON.stringify(routes));
    loadRouteData();
    showNotification('Route added successfully!', 'success');
}

// Edit a route
function editRoute(id, data) {
    const routes = JSON.parse(localStorage.getItem(DB_KEYS.ROUTES) || '[]');
    const index = routes.findIndex(r => r.id === parseInt(id));
    
    if (index !== -1) {
        routes[index] = {
            id: parseInt(id),
            name: data.name,
            number: data.number,
            stops: parseInt(data.stops),
            distance: parseInt(data.distance),
            fare: data.fare,
            vehicles: parseInt(data.vehicles),
            trips: parseInt(data.trips)
        };
        
        localStorage.setItem(DB_KEYS.ROUTES, JSON.stringify(routes));
        loadRouteData();
        showNotification('Route updated successfully!', 'success');
    }
}

// Edit an item
function editItem(type, id) {
    const data = JSON.parse(localStorage.getItem(DB_KEYS[type.toUpperCase()]) || '[]');
    const item = data.find(item => item.id === id);
    
    if (item) {
        if (type === 'vehicle') {
            showPopupForm('Edit Vehicle', getVehicleFormFields(), 'editVehicle', item);
        } else if (type === 'staff') {
            showPopupForm('Edit Staff Member', getStaffFormFields(), 'editStaff', item);
        } else if (type === 'route') {
            showPopupForm('Edit Route', getRouteFormFields(), 'editRoute', item);
        }
    }
}

// Confirm delete action
function confirmDelete(type, id) {
    const modal = document.getElementById('confirmation-modal');
    const message = document.getElementById('confirm-message');
    const confirmYes = document.getElementById('confirm-yes');
    
    message.textContent = `Are you sure you want to delete this ${type}? This action cannot be undone.`;
    
    confirmYes.onclick = function() {
        deleteItem(type, id);
        hideConfirmation();
    };
    
    modal.classList.add('active');
}

// Hide confirmation modal
function hideConfirmation() {
    document.getElementById('confirmation-modal').classList.remove('active');
}

// Delete an item
function deleteItem(type, id) {
    const key = DB_KEYS[type.toUpperCase()];
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    const newData = data.filter(item => item.id !== id);
    
    localStorage.setItem(key, JSON.stringify(newData));
    
    // Reload the data
    if (type === 'vehicle') {
        loadVehicleData();
    } else if (type === 'staff') {
        loadStaffData();
    } else if (type === 'route') {
        loadRouteData();
    } else if (type === 'complaint') {
        loadComplaintData();
    }
    
    updateDashboardMetrics();
    showNotification(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully!`, 'success');
}

// View GPS location
function viewGPS(id) {
    const vehicles = JSON.parse(localStorage.getItem(DB_KEYS.VEHICLES) || '[]');
    const vehicle = vehicles.find(v => v.id === id);
    
    if (vehicle) {
        alert(`GPS tracking for ${vehicle.regNumber} would open here. This would show real-time vehicle location on a map.`);
    }
}

// View complaint details
function viewComplaint(id) {
    const complaints = JSON.parse(localStorage.getItem(DB_KEYS.COMPLAINTS) || '[]');
    const complaint = complaints.find(c => c.id === id);
    
    if (complaint) {
        alert(`Complaint Details:\n\nComplaint: ${complaint.complaint}\nCategory: ${complaint.category}\nStatus: ${complaint.status}\nPassenger: ${complaint.passenger}\nDate: ${complaint.date}`);
    }
}

// Resolve a complaint
function resolveComplaint(id) {
    const complaints = JSON.parse(localStorage.getItem(DB_KEYS.COMPLAINTS) || '[]');
    const index = complaints.findIndex(c => c.id === id);
    
    if (index !== -1) {
        complaints[index].status = 'Resolved';
        localStorage.setItem(DB_KEYS.COMPLAINTS, JSON.stringify(complaints));
        loadComplaintData();
        showNotification('Complaint marked as resolved!', 'success');
    }
}

// Resolve all complaints
function resolveAllComplaints() {
    const complaints = JSON.parse(localStorage.getItem(DB_KEYS.COMPLAINTS) || '[]');
    
    complaints.forEach(complaint => {
        complaint.status = 'Resolved';
    });
    
    localStorage.setItem(DB_KEYS.COMPLAINTS, JSON.stringify(complaints));
    loadComplaintData();
    showNotification('All complaints marked as resolved!', 'success');
}

// Handle export actions
function handleExport(format) {
    const dateRange = document.getElementById('date-range').value;
    const reportType = document.getElementById('report-type').value;
    
    // In a real application, this would generate and download the file
    // For this demo, we'll just show a notification
    showNotification(`Preparing ${format.toUpperCase()} export for ${reportType} report (${dateRange})...`, 'info');
    
    // Simulate export process
    setTimeout(() => {
        showNotification(`Report exported to ${format.toUpperCase()} successfully!`, 'success');
    }, 1500);
}

// Show notification message
function showNotification(message, type = 'success') {
    // Create notification element if it doesn't exist
    let notification = document.querySelector('.notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.className = 'notification';
        document.body.appendChild(notification);
    }
    
    // Set message and type
    notification.textContent = message;
    notification.className = `notification ${type}`;
    
    // Add icon based on type
    let icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    if (type === 'info') icon = 'fa-info-circle';
    
    notification.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
    
    // Show notification
    notification.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}