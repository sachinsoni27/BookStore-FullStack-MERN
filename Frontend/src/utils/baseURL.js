const getBaseUrl = () => {
    return import.meta.env.DEV ? "http://localhost:5000" : ""
}

export default getBaseUrl;