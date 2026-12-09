import { useLocalSearchParams } from "expo-router";
import OwnerPropertyForm from "../../../src/components/OwnerPropertyForm";

export default function EditOwnerPropertyScreen() {
  const { id } = useLocalSearchParams();
  return <OwnerPropertyForm propertyId={id} />;
}