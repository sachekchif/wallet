import { Tabs } from 'antd';
import { useAccountSettings } from '../../components/PersonSettings/useAccountSettings';
import { BusinessInfoSection } from '../../components/PersonSettings/BusinessInfoSection';
import { UserProfileSection } from '../../components/PersonSettings/UserProfileSection';


export const AccountSettingsPage = () => {
  const {
    businessInfo,
    loading,
    saveBusinessInfo,
    profileData,
    orgKycData,
    orgKycResponse,
  } = useAccountSettings();

  const userProfileInfo = profileData ? {
    fullName: profileData.userInfo.fullName,
    email: profileData.userInfo.email,
    phone: orgKycData?.phone_number || '',
    role: profileData.userRoleInfo.roleName,
    department: '',
    kycStatus: orgKycResponse?.statusCode === "96" ? 'unverified' : 'verified' as any
  } : undefined;

  const items = [
    {
      key: '1',
      label: 'User Profile',
      children: (
        <UserProfileSection 
          initialValues={userProfileInfo} 
          pageLoading={loading.page}
        />
      ),
    },
    {
      key: '3',
      label: 'Organization',
      children: (
        <BusinessInfoSection
          initialValues={businessInfo}
          onSave={saveBusinessInfo}
          loading={loading.business}
          kycData={orgKycData}
        />
      ),
    }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Account Settings</h1>
        <p className="text-gray-500">Manage your profile and business information</p>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm">
        <Tabs defaultActiveKey="1" items={items} className="px-6 pb-6" />
      </div>
    </div>
  );
};

export default AccountSettingsPage;
