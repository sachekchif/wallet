import { useState, useEffect } from 'react';
import { message } from 'antd';
import { useFetchProfileDetailsQuery, useFetchOrganizationKycQuery } from '../../store/api/profileApi';
import { useFetchOrganizationDetailsQuery } from '../../store/api/configApi';

interface BusinessInfo {
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  taxId?: string;
}

interface SecuritySettings {
  twoFactorEnabled: boolean;
}

interface BillingInfo {
  plan: 'free' | 'pro';
  status: 'active' | 'past_due' | 'canceled';
  nextBillingDate?: string;
  paymentMethod: string;
}

export const useAccountSettings = () => {
  const { data: profileData, isLoading: profileLoading, error: profileError } = useFetchProfileDetailsQuery();
  const { data: orgData, isLoading: orgLoading, error: orgError } = useFetchOrganizationDetailsQuery();
  const { data: orgKycResponse, isLoading: orgKycLoading, error: orgKycError } = useFetchOrganizationKycQuery();

  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>({
    businessName: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    taxId: '',
  });

  useEffect(() => {
    if (orgData?.data) {
      const { data } = orgData;
      setBusinessInfo(prev => ({
        ...prev,
        businessName: data.business_Name || data.name || prev.businessName,
        email: data.email || prev.email,
        phone: data.phone_number || data.phone || prev.phone,
        address: data.address || prev.address,
        taxId: data.tin_Number || data.taxId || prev.taxId,
      }));
    }
  }, [orgData]);

  useEffect(() => {
    if (profileData?.data) {
      const { data } = profileData;
      setBusinessInfo(prev => ({
        ...prev,
        contactName: data.userInfo.fullName || '',
        email: prev.email || data.userInfo.email || '',
      }));
    }
  }, [profileData]);

  useEffect(() => {
    if (profileError || orgError || orgKycError) {
      message.error('Failed to fetch account settings');
    }
  }, [profileError, orgError, orgKycError]);

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorEnabled: false,
  });

  const [billingInfo] = useState<BillingInfo>({
    plan: 'free',
    status: 'active',
    nextBillingDate: 'July 1, 2023',
    paymentMethod: 'Visa ending in 4242',
  });

  const [loading, setLoading] = useState({
    business: false,
    security: false,
    billing: false,
  });



  const saveBusinessInfo = async (values: BusinessInfo) => {
    setLoading({ ...loading, business: true });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Business info saved:', values);
    } finally {
      setLoading({ ...loading, business: false });
    }
  };

  const toggle2FA = async (enabled: boolean) => {
    setLoading({ ...loading, security: true });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      setSecuritySettings({ ...securitySettings, twoFactorEnabled: enabled });
    } finally {
      setLoading({ ...loading, security: false });
    }
  };

  const regenerateBackupCodes = async () => {
    setLoading({ ...loading, security: true });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      message.info('New backup codes generated: ABC123, DEF456, GHI789');
    } finally {
      setLoading({ ...loading, security: false });
    }
  };

  const upgradePlan = async () => {
    setLoading({ ...loading, billing: true });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      message.success('Upgraded to Pro plan!');
    } finally {
      setLoading({ ...loading, billing: false });
    }
  };

  const updatePaymentMethod = async () => {
    message.info('Redirecting to payment method update');
  };

  const viewInvoices = async () => {
    message.info('Showing invoice history');
  };

  return {
    businessInfo,
    securitySettings,
    billingInfo,
    loading: {
      ...loading,
      business: profileLoading || orgLoading || orgKycLoading || loading.business
    },
    saveBusinessInfo,
    toggle2FA,
    regenerateBackupCodes,
    upgradePlan,
    updatePaymentMethod,
    viewInvoices,
    profileData: profileData?.data,
    orgData: orgData?.data,
    orgKycData: orgKycResponse?.data,
    orgKycResponse: orgKycResponse
  };
};