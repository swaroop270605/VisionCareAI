import { Grid } from "@mui/material";

import PageHeader from "../../components/Common/PageHeader";

import HospitalSettings from "../../components/Settings/HospitalSettings";
import ProfileSettings from "../../components/Settings/ProfileSettings";

export default function Settings() {
  return (
    <>
      <PageHeader title="Settings" />

      <Grid container spacing={3}>

        <Grid size={{ xs: 12, md: 6 }}>
          <HospitalSettings />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <ProfileSettings />
        </Grid>

      </Grid>
    </>
  );
}