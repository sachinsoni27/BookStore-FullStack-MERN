const isDemoPaymentEnabled = () => {
  const runtimeEnvironment = (process.env.NODE_ENV || "development").toLowerCase();
  const demoSetting = (process.env.ENABLE_DUMMY_PAYMENTS || "true").toLowerCase();
  return runtimeEnvironment !== "production" && demoSetting !== "false";
};

module.exports = { isDemoPaymentEnabled };
