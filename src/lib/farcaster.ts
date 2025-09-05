import axios from 'axios';

const NEYNAR_API_KEY = import.meta.env.VITE_NEYNAR_API_KEY;

const neynarApi = axios.create({
  baseURL: 'https://api.neynar.com/v2',
  headers: {
    'api_key': NEYNAR_API_KEY,
    'Content-Type': 'application/json',
  },
});

export interface FarcasterUser {
  fid: number;
  username: string;
  displayName: string;
  pfpUrl: string;
  bio: string;
  followerCount: number;
  followingCount: number;
  verifications: string[];
}

export interface FarcasterProfile {
  user: FarcasterUser;
  bio: {
    text: string;
    mentionedProfiles: any[];
  };
  followerCount: number;
  followingCount: number;
  pfp: {
    url: string;
  };
  profile: {
    bio: {
      text: string;
    };
  };
  username: string;
  displayName: string;
  fid: number;
}

export const getUserByFid = async (fid: number): Promise<FarcasterProfile | null> => {
  try {
    const response = await neynarApi.get(`/farcaster/user?fid=${fid}`);
    return response.data.result?.user || null;
  } catch (error) {
    console.error('Error fetching Farcaster user:', error);
    return null;
  }
};

export const getUserByUsername = async (username: string): Promise<FarcasterProfile | null> => {
  try {
    const response = await neynarApi.get(`/farcaster/user-by-username?username=${username}`);
    return response.data.result?.user || null;
  } catch (error) {
    console.error('Error fetching Farcaster user by username:', error);
    return null;
  }
};

export const verifyFarcasterSignature = async (
  message: string,
  signature: string,
  fid: number
): Promise<boolean> => {
  try {
    const response = await neynarApi.post('/farcaster/verify-signature', {
      message,
      signature,
      fid,
    });
    return response.data.result?.valid || false;
  } catch (error) {
    console.error('Error verifying Farcaster signature:', error);
    return false;
  }
};

export const getFarcasterUserFromAddress = async (address: string): Promise<FarcasterProfile | null> => {
  try {
    // First, get the user by their connected address
    const response = await neynarApi.get(`/farcaster/user-by-verification?address=${address}`);
    
    if (response.data.result?.user) {
      return response.data.result.user;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching Farcaster user by address:', error);
    return null;
  }
};

export const searchFarcasterUsers = async (query: string): Promise<FarcasterProfile[]> => {
  try {
    const response = await neynarApi.get(`/farcaster/user-search?q=${encodeURIComponent(query)}`);
    return response.data.result?.users || [];
  } catch (error) {
    console.error('Error searching Farcaster users:', error);
    return [];
  }
};

export const testNeynarConnection = async (): Promise<boolean> => {
  try {
    // Test with a known user (fid 1 is usually valid)
    const response = await neynarApi.get('/farcaster/user?fid=1');
    return !!response.data.result;
  } catch (error) {
    console.error('Neynar connection test failed:', error);
    return false;
  }
};
