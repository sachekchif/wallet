import { Typography, Tabs } from 'antd';
import { useAccountSettings } from '../../components/PersonSettings/useAccountSettings';
import { BusinessInfoSection } from '../../components/PersonSettings/BusinessInfoSection';
import { SecuritySection } from '../../components/PersonSettings/SecuritySection';
import { UserProfileSection } from '../../components/PersonSettings/UserProfileSection';
// import { BillingSection } from '../../components/PersonSettings/BillingSection'; // keeping for reference if needed

const { Text } = Typography;

export const AccountSettingsPage = () => {
  const {
    businessInfo,
    securitySettings,
    // billingInfo,
    loading,
    saveBusinessInfo,
    toggle2FA,
    regenerateBackupCodes,
    profileData,
    // upgradePlan,
    // updatePaymentMethod,
    orgKycData,
    orgKycResponse,
  } = useAccountSettings();

  const userProfileInfo = profileData ? {
    fullName: profileData.userInfo.fullName,
    email: profileData.userInfo.email,
    phone: '', // Not in API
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
      key: '2',
      label: 'Security',
      children: (
        <SecuritySection
          twoFactorEnabled={securitySettings.twoFactorEnabled}
          onToggle2FA={toggle2FA}
          onRegenerateBackupCodes={regenerateBackupCodes}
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
    },
    {
      key: '4',
      label: 'Notifications',
      children: (
        <div className="p-8 text-center bg-gray-50 rounded-lg mt-6 border border-dashed border-gray-300">
          <Text type="secondary">Notification preferences coming soon.</Text>
        </div>
      )
    }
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