# 🔬 Research Lab Management System

> A shared digital workspace for the people, teams, and research coming out of a modern laboratory.

The **Research Lab Management System (RLMS)** brings core lab information together in one place. Researchers can discover teams and publications, find colleagues, and follow lab updates, while administrators manage teams and oversee publication workflows.

## ✨ What you can do

- 👩‍🔬 **Explore researcher profiles** and find people by name, expertise, or affiliation
- 👥 **Discover research teams**, their members, focus areas, and projects
- 📄 **Share and review publications** through role-aware workflows
- 📰 **Keep up with lab news** and announcements
- 🔐 **Use role-based workspaces** for administrators, professors, doctors, and PhD students
- 🌍 **Switch languages** with English, French, and Arabic interface translations

## 🖥️ Built with

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |

## 🧭 How it fits together

The React frontend communicates with an Express API backed by MongoDB. The API is organized around authentication, researchers, teams, publications, news, and search. Authentication and role checks protect the application’s management workflows.

```text
Browser → React application → Express API → MongoDB
```

## 📂 Repository layout

```text
research-lab-management-system/
├── research-lab-frontend/       # React web application
└── rlms-backend/
    └── rlms-backend/            # Express API and MongoDB models
```

## 🚀 Try it locally

Run the backend and frontend in separate terminals. The backend requires MongoDB and a private `.env` file; see the [backend setup guide](./rlms-backend/rlms-backend/README.md) for configuration and safe development seeding.

## 🔒 Security note

Never publish `.env` or paste secrets into source code. Use `.env.example` as the shareable configuration template.
