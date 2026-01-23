import patientService from '../services/patientService';
import appointmentService from '../services/appointmentService';
import medicoService from '../services/medicoService';

const firstNames = ['Juan', 'María', 'Pedro', 'Ana', 'Luis', 'Carmen', 'José', 'Laura', 'Carlos', 'Sofía'];
const lastNames = ['Pérez', 'García', 'López', 'Rodríguez', 'González', 'Martínez', 'Sánchez', 'Ramírez', 'Torres', 'Flores'];

const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min) + min);

// Helper to get Doctors (or create one if missing)
const getDoctors = async () => {
    try {
        console.log("Buscando médicos registrados...");
        const medicosResponse = await medicoService.getMedicos();
        let ids = [];

        if (medicosResponse && Array.isArray(medicosResponse)) {
            ids = medicosResponse.map(m => m.id);
        } else if (medicosResponse && medicosResponse.data && Array.isArray(medicosResponse.data)) {
            ids = medicosResponse.data.map(m => m.id);
        }

        if (ids.length > 0) {
            console.log(`Se encontraron ${ids.length} médicos existentes.`);
            return ids;
        }

        console.log("No se encontraron médicos. CREANDO UNO AUTOMÁTICAMENTE...");

        // Si llegamos aquí, NO hay médicos. Creamos uno desde cero para asegurar que funcione.
        const userService = (await import('../services/userService')).default;

        // 1. Crear Usuario Doctor
        const userPayload = {
            name: 'Dr. Automático',
            email: `auto_doc_${Date.now()}@test.com`,
            username: `autodoc_${Date.now()}`,
            password: 'password123',
            phone: '999000111',
            roles: [2] // ID 2 = Doctor
        };

        const userResp = await userService.createUser(userPayload);
        let userId = null;
        let userDoc = getRandomInt(10000000, 99999999).toString();

        if (userResp && userResp.user && userResp.user.id) {
            userId = userResp.user.id;
        } else if (userResp && userResp.data && userResp.data.id) {
            userId = userResp.data.id;
        } else if (userResp && userResp.id) {
            userId = userResp.id;
        }

        if (userId) {
            // 2. Registrar en tabla 'medicos'
            const medicoPayload = {
                user_id: userId,
                especialidad_id: 1, // General
                numero_colegiatura: `CMP-${getRandomInt(10000, 99999)}`,
                rne: `RNE-${getRandomInt(10000, 99999)}`,
                documento_identidad: userDoc,
                fecha_nacimiento: '1980-01-01',
                telefono: userPayload.phone,
                direccion: 'Consultorio Auto'
            };

            const medResp = await medicoService.createMedico(medicoPayload);
            let newId = null;
            if (medResp && medResp.id) newId = medResp.id;
            else if (medResp && medResp.data && medResp.data.id) newId = medResp.data.id;

            if (newId) {
                console.log("¡Médico automático creado con éxito! ID:", newId);
                return [newId];
            }
        }

    } catch (e) {
        console.error("Error crítico obteniendo/creando médicos", e);
    }
    return [];
};

export const generatePatients = async (count = 5) => {
    const createdIds = [];
    console.log(`Generando ${count} pacientes...`);

    for (let i = 0; i < count; i++) {
        const nombre = getRandomElement(firstNames);
        const apellido = getRandomElement(lastNames);
        const dni = getRandomInt(10000000, 99999999).toString();
        const hc = `HC-${Date.now()}-${getRandomInt(100, 999)}`;

        try {
            const payload = {
                nombres: nombre,
                apellido_paterno: apellido,
                apellido_materno: '',
                documento_identidad: dni,
                tipo_documento: 'DNI',
                numero_historia: hc,
                fecha_nacimiento: '1990-01-01',
                genero: getRandomElement(['M', 'F']),
                telefono: `9${getRandomInt(10000000, 99999999)}`,
                direccion: 'Av. Test ' + getRandomInt(1, 100),
                email: `paciente${dni}@test.com`
            };

            const response = await patientService.createPatient(payload);
            let newPatient = response;
            if (response && response.data) newPatient = response.data;

            if (newPatient && newPatient.id) {
                createdIds.push(newPatient.id);
                console.log(`Paciente creado: ${nombre} ${apellido}`);
            }
        } catch (e) {
            console.error("Error creando paciente", e);
        }
    }
    return { success: true, message: `Se crearon ${createdIds.length} pacientes.`, ids: createdIds };
};

export const generateAppointments = async (count = 5) => {
    try {
        console.log("Generando citas...");
        const doctorIds = await getDoctors();

        if (doctorIds.length === 0) {
            // Último intento desesperado: asumiendo ID 1 si falla todo
            return { success: false, message: 'No hay médicos registrados para asignar citas. Intente crear un Médico primero.' };
        }

        // Obtener pacientes existentes
        let patientIds = [];
        try {
            const patResponse = await patientService.getPatients(1, '', 100);
            // Manejar estructura de respuesta
            if (patResponse && Array.isArray(patResponse.data)) {
                patientIds = patResponse.data.map(p => p.id);
            } else if (patResponse && patResponse.data && Array.isArray(patResponse.data.data)) { // Paginated
                patientIds = patResponse.data.data.map(p => p.id);
            } else if (Array.isArray(patResponse)) {
                patientIds = patResponse.map(p => p.id);
            }
        } catch (e) {
            console.error("Error obteniendo pacientes", e);
        }

        if (patientIds.length === 0) {
            return { success: false, message: 'No hay pacientes. Genere pacientes primero.' };
        }

        const today = new Date().toISOString().split('T')[0];
        let createdCount = 0;

        for (let i = 0; i < count; i++) {
            const patientId = getRandomElement(patientIds);
            const doctorId = getRandomElement(doctorIds);
            const numAtencion = `AT-${Date.now()}-${getRandomInt(1000, 9999)}`;

            try {
                await appointmentService.createAppointment({
                    paciente_id: patientId,
                    medico_id: doctorId,
                    numero_atencion: numAtencion,
                    fecha_atencion: today,
                    hora_ingreso: `${getRandomInt(8, 18)}:00:00`,
                    tipo_atencion: 'Consulta Externa',
                    estado: 'Programada',
                    motivo_consulta: 'Cita Generada'
                });
                createdCount++;
            } catch (e) {
                console.error("Error creando cita", e);
            }
        }

        return { success: true, message: `Se crearon ${createdCount} citas con éxito.` };

    } catch (e) {
        return { success: false, message: e.message };
    }
};

export const generateDoctors = async (count = 3) => {
    try {
        console.log(`Generando ${count} médicos...`);
        const userService = (await import('../services/userService')).default;

        let createdCount = 0;

        for (let i = 0; i < count; i++) {
            const nombre = `Dr. ${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`;
            const email = `doctor${Date.now()}_${i}@test.com`;

            try {
                // 1. Crear Usuario
                const userPayload = {
                    name: nombre,
                    email: email,
                    username: `doc_${Date.now()}_${i}`,
                    password: 'password123',
                    phone: `9${getRandomInt(10000000, 99999999)}`,
                    roles: [2]
                };

                const userResp = await userService.createUser(userPayload);
                let userId = null;
                let userDocId = null;

                if (userResp && userResp.user && userResp.user.id) {
                    userId = userResp.user.id;
                    userDocId = userResp.user.documento_identidad;
                } else if (userResp && userResp.data && userResp.data.id) {
                    userId = userResp.data.id;
                } else if (userResp && userResp.id) {
                    userId = userResp.id;
                }

                if (!userId) { continue; }

                // 2. Crear Ficha Médico
                const medicoPayload = {
                    user_id: userId,
                    especialidad_id: 1,
                    numero_colegiatura: `CMP-${getRandomInt(10000, 99999)}`,
                    rne: `RNE-${getRandomInt(10000, 99999)}`,
                    documento_identidad: userDocId || getRandomInt(10000000, 99999999).toString(),
                    fecha_nacimiento: '1980-05-20',
                    telefono: userPayload.phone,
                    direccion: 'Consultorio Medico Central'
                };

                const medicoResp = await medicoService.createMedico(medicoPayload);
                if (medicoResp) createdCount++;

            } catch (e) {
                console.error("Error creando médico", e);
            }
        }

        return { success: true, message: `Se crearon ${createdCount} nuevos médicos.` };

    } catch (e) {
        return { success: false, message: e.message };
    }
};

export const generateTestData = async () => {
    await generateDoctors(1);
    const pResult = await generatePatients();
    const aResult = await generateAppointments();
    return { success: true, message: `Proceso completo.` };
};
