import { useParams } from "react-router-dom";
import { VenueOverview } from "../../components/venue";

const DetailVenuePage = () => {
	const { id } = useParams();
	return <VenueOverview key={id} id={id} />;
};

export default DetailVenuePage;
