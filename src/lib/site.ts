export const site = {
    name: "Harikesh Mishra",
    avatar: "/apple-touch-icon.png" as string,
    email: "mharikesh11@gmail.com",
    phone: "+91 9082146400",
    resumePdfPath: "/Harikesh_Mishra_Resume_1b5507cd.pdf",
    /** Paths earlier resumes were shared at. They redirect to the current PDF. */
    retiredResumePdfPaths: [
        "/Harikesh_Mishra_Resume.pdf",
        "/Harikesh_Mishra_Resume_55904f69.pdf",
        "/Harikesh_Mishra_Resume_ffc6a772.pdf",
    ],
    resumePdfDownloadName: "Harikesh_Mishra_Resume.pdf",
    url: "https://www.harikesh.xyz",
    /** Full and compact status lines on Home and Resume. */
    availability: "Open to backend and full stack roles",
    availabilityShort: "Open to backend & full stack",
    description:
        "Harikesh Mishra is a software engineer who builds resilient React and backend systems, solves production problems, and writes about how modern software works.",
    socials: {
        github: "https://github.com/Harikesh666/",
        linkedin: "https://www.linkedin.com/in/harikesh-mishra/",
    },
} as const;

export const absoluteUrl = (path = "") =>
    `${site.url}${path}`.replace(/\/+$/, "") || site.url;
