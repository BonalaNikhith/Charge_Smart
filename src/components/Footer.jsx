import PropTypes from 'prop-types';
import '../styles/footer.css';

function Footer({ setOpenSearchBar, showList, setShowList, clearPlugFilter }) {
  const togglehandler = () => {
    setOpenSearchBar((current) => !current);
  };

  return (
    <div className="footer__outer">
      <button className="footer__button" onClick={togglehandler}>
        Toggle Search
      </button>
      <button className="footer__button" onClick={() => setShowList((value) => !value)}>
        {showList ? 'Hide List' : 'Show List'}
      </button>
      <button className="footer__button" onClick={clearPlugFilter}>
        Reset Filters
      </button>
    </div>
  );
}

Footer.propTypes = {
  clearPlugFilter: PropTypes.func,
  setOpenSearchBar: PropTypes.func.isRequired,
  setShowList: PropTypes.func,
  showList: PropTypes.bool,
};

Footer.defaultProps = {
  clearPlugFilter: () => {},
  setShowList: () => {},
  showList: false,
};

export default Footer;
