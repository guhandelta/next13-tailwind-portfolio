const data = [
    {
        title: "Sr Software Developer",
        company: "JP Morgan Chase",
        companyWebsite: "https://www.jpmorganchase.com/",
        objective: "Develop the UI for the Customer Teller Express application using ReactJS, TypeScript, and MDS Web UI.",
        location: "Westerville, OH",
        description: [
            "  • Built CTLX UI with React, TypeScript, and MDS Web UI, delivering a performant & intuitive experience.",
            "  • Optimized server-state management with TanStack Query, improving data sync and reducing redundant API traffic.",
            "  • Strengthened release quality through automated testing with React Testing Library, enabling reliable deployments."
        ],
        time: "10/2025 – Present"
    },
    {
        title: "ReactJS Developer",
        company: "Essent Guaranty",
        companyWebsite: "https://essent.us/",
        objective: "Architected and maintained a mortgage insurance management portal UI using React, Material-UI, and Redux Toolkit.",
        location: "Winston-Salem, NC",
        description: [
            "  • Developed responsive UI components with React and Material-UI.",
            "  • Implemented global state management and asynchronous flows with Redux Toolkit.",
            "  • Optimized state updates and rendering performance through normalized state and memoized selectors.",
            "  • Authored unit tests with React Testing Library, facilitating reliable CI/CD deployments on Azure."
        ],
        time: "12/2023 – 09/2025"
    },
    {
        title: "ReactJS Developer",
        company: "FreeWire Technologies",
        companyWebsite: "https://freewiretech.com/",
        objective: "Built an asset management platform UI with React, TypeScript, Material-UI, and AWS services.",
        location: "Newark, CA",
        description: [
            "  • Engineered responsive dashboard components using React, Redux Toolkit, and Material-UI.",
            "  • Centralized application state with Redux Toolkit to simplify logic and reduce boilerplate.",
            "  • Validated components with React Testing Library and end-to-end tests in Cypress.",
            "  • Pioneered micro-frontend migration using Webpack Module Federation, enabling independent deployments."
        ],
        time: "12/2022 – 12/2023"
    },
    {
        title: "ReactJS Developer",
        company: "Wells Fargo",
        companyWebsite: "https://www.wellsfargo.com/",
        objective: "Migrated a brokerage application UI from JSTL/HTML5 to a type-safe React and TypeScript codebase.",
        location: "Charlotte, NC",
        description: [
            "  • Ported legacy views to React + TypeScript with Material-UI, boosting performance and maintainability.",
            "  • Designed reusable, type-safe component library to ensure UI consistency.",
            "  • Leveraged React Hooks for state and side-effect management across devices.",
            "  • Deployed serverless Node.js services on AWS Lambda to handle backend tasks and reduce costs."
        ],
        time: "02/2022 – 11/2022"
    },
    {
        title: "Fullstack Developer",
        company: "AT&T",
        companyWebsite: "https://www.att.com/",
        objective: "Developed a real-time server utilization analytics dashboard using React and TypeScript.",
        location: "Plano, TX",
        description: [
            "  • Built dynamic data visualizations with React and Chart.js.",
            "  • Integrated GraphQL APIs for performant CRUD operations.",
            "  • Performed stress testing on Azure-hosted services with JMeter to ensure scalability."
        ],
        time: "01/2021 – 12/2021"
    },
    {
        title: "Fullstack Developer",
        company: "Discover Financial Services",
        companyWebsite: "https://www.discover.com/",
        objective: "Created a credit-card usage analytics dashboard with Next.js, Material-UI, and AWS.",
        location: "Riverwoods, IL",
        description: [
            "  • Implemented SSR and client routing with Next.js for faster page loads.",
            "  • Developed RESTful APIs in Python Flask to surface data insights.",
            "  • Crafted interactive charts with D3.js for complex data visualizations.",
            "  • Unit tested React components using Jest and Enzyme in a TDD workflow."
        ],
        time: "12/2019 – 07/2020"
    },
    {
        title: "Fullstack Developer",
        company: "Barclay Card USA",
        companyWebsite: "https://cards.barclaycardus.com/",
        objective: "Built a credit-card portal UI using React Hooks and Next.js.",
        location: "Parsippany, NJ",
        description: [
            "  • Enhanced user interfaces with React Hooks and Material-UI.",
            "  • Refactored legacy codebases to adopt React 16.8 features without breaking changes.",
            "  • Increased test coverage by driving UI development with Jest and React Testing Library."
        ],
        time: "08/2019 – 12/2019"
    },
    {
        title: "ReactJS Developer",
        company: "Express Scripts International",
        companyWebsite: "https://express-scripts.com/",
        objective: "Developed interactive patient-data visualizations with React and ECharts.",
        location: "Franklin Lakes, NJ",
        description: [
            "  • Migrated to React 16.8 with Hooks for cleaner component logic.",
            "  • Visualized large datasets using Chart.js while preserving performance.",
            "  • Wrote unit tests with Jest and Enzyme under a test-driven approach."
        ],
        time: "12/2018 – 08/2019"
    },
    {
        title: "Fullstack Developer",
        company: "Blue Shield of California",
        companyWebsite: "https://www.blueshieldca.com/",
        objective: "Upgraded 'Find a Doctor' portal UI from Angular 2 to Angular 4/TypeScript.",
        location: "San Francisco, CA",
        description: [
            "  • Refactored Angular 2 components to Angular 4, enhancing functionality and UX.",
            "  • Collaborated with UX engineers during requirement workshops.",
            "  • Implemented responsive design with Bootstrap 4 and adaptive layouts."
        ],
        time: "05/2018 – 11/2018"
    },
    {
        title: "Fullstack Developer",
        company: "N2 Services",
        companyWebsite: "https://n2sglobal.com/",
        objective: "Modernized 'Find a Doctor' portal UI using Angular 4, improving performance and UX.",
        location: "Jacksonville, FL",
        description: [
            "  • Converted AngularJS controllers and services to Angular 2 components.",
            "  • Implemented template-driven and reactive forms with client- and server-side validation.",
            "  • Applied Material Design components for consistent responsive styling."
        ],
        time: "07/2017 – 04/2018"
    },
    {
        title: "Web Developer",
        company: "Mildred Mitchell-Bateman Hospital",
        companyWebsite: "http://batemanhospital.org/",
        objective: "Built an equipment management web app with Bootstrap and Django.",
        location: "Huntington, WV",
        description: [
            "  • Designed responsive interfaces with Bootstrap 4.",
            "  • Implemented Django ORM for SQLite to manage equipment and user data.",
            "  • Developed notification workflows for maintenance requests via Django views and templates."
        ],
        time: "01/2017 – 05/2017"
    },
    {
        title: "IoT Developer",
        company: "WV Aquavit – Marshall University",
        companyWebsite: "https://wvaquavit.marshall.edu/",
        objective: "Engineered an IoT sensor network to monitor Ohio River pH, leveraging IBM Cloud for analytics.",
        location: "Huntington, WV",
        description: [
            "  • Built wireless sensor nodes with Raspberry Pi and Arduino.",
            "  • Integrated Vernier pH sensors for real-time water quality measurements.",
            "  • Processed and visualized sensor data on IBM Bluemix to generate actionable reports."
        ],
        time: "03/2016 – 05/2016"
    }
];

export default data;