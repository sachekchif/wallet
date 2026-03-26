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
    phone: '',
    role: profileData.userRoleInfo.roleName,
    department: '',
    kycStatus: orgKycResponse?.statusCode === "96" ? 'unverified' : 'verified' as any
  } : undefined;

  const items = [
    {
      key: '1',
      label: 'User Profile',
      children: <UserProfileSection initialValues={userProfileInfo} loading={loading.business} />,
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
    },
  ];

  return (
    <div className="px-6">
      <div className="mb-6">
        <h3 className=" text-xl font-medium tracking-wide">Settings</h3>
        <p className="text-sm text-gray-600">Manage your personal profile and account security settings.</p>
      </div>
      <Tabs defaultActiveKey="1" items={items} />
    </div>
  );
};

export default AccountSettingsPage;
