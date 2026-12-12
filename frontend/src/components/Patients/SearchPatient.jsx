import { InputAdornment, TextField } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";

export default function SearchPatient({ value, onChange }) {
  return (
    <TextField
      placeholder="Search by patient name, hospital ID or patient ID"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      sx={{ "& .MuiOutlinedInput-root": { bgcolor: "#fff" } }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchRoundedIcon color="action" />
          </InputAdornment>
        ),
      }}
    />
  );
}
