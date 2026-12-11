const firebaseConfig = {
    apiKey: "AIzaSyCdi7yoFDuKzWByMu6LPOLDGJBp7qI4Sck",
    authDomain: "final-project-54f9e.firebaseapp.com",
    projectId: "final-project-54f9e",
    storageBucket: "final-project-54f9e.firebasestorage.app",
    messagingSenderId: "16012391916",
    appId: "1:16012391916:web:4e1f665c4aff1729467cc9",
    measurementId: "G-3JFQT8J502"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

const form = document.getElementById('input');
const search = document.getElementById('search');
const filterStatus = document.getElementById('filter-status');
const searchButton = document.getElementById('search-button');
const deleteCompany = document.getElementById('delete-company');
const deleteRole = document.getElementById('delete-role');
const deleteButton = document.getElementById('delete-button');
const deleteMessage = document.getElementById('delete-message');
const editButton = document.getElementById('edit-button');
const saveButton = document.getElementById('save-button');
const logoutButton = document.getElementById('logout-button');
const userEmail = document.getElementById('user-email');

let editingId = '';
const message = document.getElementById('message');
const applicationList = document.getElementById('application-list');

const totalCount = document.getElementById('total-count');
const appliedCount = document.getElementById('applied-count');
const interviewCount = document.getElementById('interview-count');
const offerCount = document.getElementById('offer-count');
const rejectedCount = document.getElementById('rejected-count');
const interestCount = document.getElementById('interested-count');

const company = document.getElementById('company');
const role = document.getElementById('role');
const statusInput = document.getElementById('status');
const locationInput = document.getElementById('location');
const dateApplied = document.getElementById('dateApplied');
const deadline = document.getElementById('deadline');

auth.onAuthStateChanged(async function (user) {
    if (user === null) {
        window.location.href = "login.html";
        return;
    }

    try {
        const snapshot = await db.collection("applications")
            .where("userId", "==", user.uid)
            .get();

        let interested = 0;
        let applied = 0;
        let interview = 0;
        let offer = 0;
        let rejected = 0;

        for (let i = 0; i < snapshot.docs.length; i++) {
            const record = snapshot.docs[i].data();

            if (record.status === "interested") {
                interested++;
            } else if (record.status === "applied") {
                applied++;
            } else if (record.status === "interview") {
                interview++;
            } else if (record.status === "offer") {
                offer++;
            } else if (record.status === "rejected") {
                rejected++;
            }
        }

        totalCount.textContent = snapshot.docs.length;
        interestCount.textContent = interested;
        appliedCount.textContent = applied;
        interviewCount.textContent = interview;
        offerCount.textContent = offer;
        rejectedCount.textContent = rejected;

    } catch (error) {
        console.error(error);
    }
});

form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const companyValue = company.value.trim();
    const roleValue = role.value.trim();
    const locationValue = locationInput.value.trim();
    const dateAppliedValue = dateApplied.value;
    const deadlineValue = deadline.value;
    const statusValue = statusInput.value;
    const errors = [];

    if (companyValue === '') {
        errors.push('Company is required.');
    }
    if (roleValue === '') {
        errors.push('Role is required.');
    }
    if (locationValue === '') {
        errors.push('Location is required.');
    }
    if (dateAppliedValue === '') {
        errors.push('Date Applied is required.');
    }
    if (statusValue === '') {
        errors.push('Status is required.');
    }
    if (deadlineValue !== '' && deadlineValue < dateAppliedValue) {
        errors.push('Deadline cannot be before Date Applied.');
    }
    if (errors.length > 0) {
        message.className = 'error';
        message.textContent = errors.join('\n');
        return;
    }

   const application = {
        userId: auth.currentUser.uid,
        company: companyValue,
        role: roleValue,
        location: locationValue,
        dateApplied: dateAppliedValue,
        deadline: deadlineValue,
        status: statusValue
    };

    try {
        if (editingId === '') {
            await db.collection('applications').add(application);
            message.className = 'success';
            message.textContent = 'Application submitted successfully';
        } else {
            await db.collection('applications').doc(editingId).update(application);
            message.className = 'success';
            message.textContent = 'Application updated successfully';
            editingId = '';
            saveButton.textContent = 'Save Application';
        }
        form.reset();
        try {
        const snapshot = await db.collection("applications").where("userId", "==", auth.currentUser.uid).get();

        let interested = 0;
        let applied = 0;
        let interview = 0;
        let offer = 0;
        let rejected = 0;

        for (let i = 0; i < snapshot.docs.length; i++) {
            const record = snapshot.docs[i].data();

            if (record.status === "interested") {
                interested++;
            } else if (record.status === "applied") {
                applied++;
            } else if (record.status === "interview") {
                interview++;
            } else if (record.status === "offer") {
                offer++;
            } else if (record.status === "rejected") {
                rejected++;
            }
        }

        totalCount.textContent = snapshot.docs.length;
        interestCount.textContent = interested;
        appliedCount.textContent = applied;
        interviewCount.textContent = interview;
        offerCount.textContent = offer;
        rejectedCount.textContent = rejected;

    } catch (error) {
        console.error(error);
    }
    } catch (error) {
        console.error('Firebase error:', error);
        message.className = 'error';
        message.textContent = 'Could not submit application.';
    }
});

searchButton.addEventListener('click', async function () {
    const searchText = search.value.trim().toLowerCase();
    const selectedStatus = filterStatus.value;
    let text = '';

    try {
        const snapshot = await db.collection('applications').where('userId', '==', auth.currentUser.uid).get();

        for (let i = 0; i < snapshot.docs.length; i++) {
            const doc = snapshot.docs[i];
            const record = doc.data();

            // indexOf gives -1 when the search text is NOT found
            const companyMatch = record.company.toLowerCase().indexOf(searchText) !== -1;
            const roleMatch = record.role.toLowerCase().indexOf(searchText) !== -1;
            const statusMatch = selectedStatus === 'all' || record.status === selectedStatus;

            if ((companyMatch || roleMatch) && statusMatch) {
                text += `${record.company} - ${record.role}\n`;
                text += `Location: ${record.location}\n`;
                text += `Status: ${record.status}\n`;
                text += `Date Applied: ${record.dateApplied}\n`;
                text += `Deadline: ${record.deadline}\n\n`;
            }
        }

        if (text === '') {
            applicationList.textContent = 'No applications found.';
        } else {
            applicationList.textContent = text;
        }
    } catch (error) {
        console.error('Firebase error:', error);
        applicationList.textContent = 'Could not load applications.';
    }
});

deleteButton.addEventListener('click', async function () {
    const companyValue = deleteCompany.value.trim().toLowerCase();
    const roleValue = deleteRole.value.trim().toLowerCase();

    if (companyValue === '' || roleValue === '') {
        deleteMessage.className = 'error';
        deleteMessage.textContent = 'Enter both a company and a role to delete.';
        return;
    }

    try {
        const snapshot = await db.collection('applications').where('userId', '==', auth.currentUser.uid).get();
        let deleted = 0;

        for (let i = 0; i < snapshot.docs.length; i++) {
            const doc = snapshot.docs[i];
            const record = doc.data();

            if (record.company.toLowerCase() === companyValue && record.role.toLowerCase() === roleValue) {
                await db.collection('applications').doc(doc.id).delete();
                deleted++;
            }
        }

        if (deleted === 0) {
            deleteMessage.className = 'error';
            deleteMessage.textContent = 'No application found with that company and role.';
        } else {
            deleteMessage.className = 'success';
            deleteMessage.textContent = `Deleted ${deleted} application(s).`;
            deleteCompany.value = '';
            deleteRole.value = '';
        }
    } catch (error) {
        console.error('Firebase error:', error);
        deleteMessage.className = 'error';
        deleteMessage.textContent = 'Could not delete application.';
    }
});

editButton.addEventListener('click', async function () {
    const companyValue = deleteCompany.value.trim().toLowerCase();
    const roleValue = deleteRole.value.trim().toLowerCase();
    editingId = '';

    try {
        const snapshot = await db.collection('applications').where('userId', '==', auth.currentUser.uid).get();

        for (let i = 0; i < snapshot.docs.length; i++) {
            const record = snapshot.docs[i].data();

            if (record.company.toLowerCase() === companyValue && record.role.toLowerCase() === roleValue) {
                editingId = snapshot.docs[i].id;
                company.value = record.company;
                role.value = record.role;
                locationInput.value = record.location;
                dateApplied.value = record.dateApplied;
                deadline.value = record.deadline;
                statusInput.value = record.status;
            }
        }

        if (editingId === '') {
            deleteMessage.className = 'error';
            deleteMessage.textContent = 'No application found with that company and role.';
        } else {
            saveButton.textContent = 'Update Application';
            deleteMessage.className = 'success';
            deleteMessage.textContent = 'Make your changes, then click Update Application.';
        }
    } catch (error) {
        console.error('Firebase error:', error);
        deleteMessage.className = 'error';
        deleteMessage.textContent = 'Could not load application.';
    }
});
