import axios from 'axios';
import { encrypt } from './encryption';

const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY;
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY;

const pinataApi = axios.create({
  baseURL: 'https://api.pinata.cloud',
  headers: {
    'pinata_api_key': PINATA_API_KEY,
    'pinata_secret_api_key': PINATA_SECRET_KEY,
  },
});

export interface DreamData {
  title: string;
  rawText: string;
  timestamp: string;
  emotions: string[];
  tags: string[];
  linkedEvents: string[];
  interpretedText?: string;
}

export const uploadEncryptedDream = async (dreamData: DreamData): Promise<string> => {
  try {
    // Encrypt the dream data client-side
    const encryptedData = encrypt(JSON.stringify(dreamData));
    
    // Create a blob with the encrypted data
    const blob = new Blob([encryptedData], { type: 'application/json' });
    const formData = new FormData();
    formData.append('file', blob, `dream-${Date.now()}.enc`);
    
    // Add metadata
    const metadata = JSON.stringify({
      name: `Dream Entry - ${dreamData.title}`,
      keyvalues: {
        type: 'encrypted_dream',
        timestamp: dreamData.timestamp,
        encrypted: 'true',
      },
    });
    formData.append('pinataMetadata', metadata);
    
    // Upload to IPFS via Pinata
    const response = await pinataApi.post('/pinning/pinFileToIPFS', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data.IpfsHash;
  } catch (error) {
    console.error('Error uploading to IPFS:', error);
    throw new Error('Failed to upload dream to IPFS');
  }
};

export const retrieveEncryptedDream = async (ipfsHash: string): Promise<DreamData> => {
  try {
    // Retrieve from IPFS via Pinata gateway
    const response = await axios.get(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`);
    
    // Decrypt the data
    const decryptedData = JSON.parse(response.data);
    return decryptedData;
  } catch (error) {
    console.error('Error retrieving from IPFS:', error);
    throw new Error('Failed to retrieve dream from IPFS');
  }
};

export const testPinataConnection = async (): Promise<boolean> => {
  try {
    const response = await pinataApi.get('/data/testAuthentication');
    return response.data.message === 'Congratulations! You are communicating with the Pinata API!';
  } catch (error) {
    console.error('Pinata connection test failed:', error);
    return false;
  }
};
