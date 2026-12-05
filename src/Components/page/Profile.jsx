
import { useEffect } from "react";
import api from "../APIs/axiosInstance";

function Profile() {
  const fetchProfile = async () => {
    try {
      const response = await api.get("/api/v1/auth/profile/");
      console.log(response.data);
    } catch (error) {
      console.error("API request failed:", error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <div>
      <h1>My Profile</h1>
      <p>Check the browser console for the profile response.</p>
    </div>
  );
}

export default Profile;
