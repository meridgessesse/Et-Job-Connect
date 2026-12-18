import axios from 'axios';
import API_BASE_URL from './config';

const API_URL = API_BASE_URL + '/contact';

const sendRequest = async (email) => {
    const response = await axios.post(API_URL, { email });
    return response.data;
};

const ContactService = {
    sendRequest,
};

export default ContactService;
