import { render } from '@testing-library/react';

import FleetTrackerWebUi from './ui';

describe('FleetTrackerWebUi', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<FleetTrackerWebUi />);
    expect(baseElement).toBeTruthy();
  });
});
