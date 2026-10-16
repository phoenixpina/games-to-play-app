const api = require('../backend/api');
const fireteams = require('../backend/fireteams');
const routes = require('../backend');

const originalFireteams = fireteams.map(team => ({ ...team }));

function mockResponse() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    end: jest.fn()
  };
}

function restoreFireteams() {
  fireteams.splice(
    0,
    fireteams.length,
    ...originalFireteams.map(team => ({ ...team }))
  );
}

beforeEach(() => {
  restoreFireteams();
});

describe('list', () => {
  test('returns recruiting teams sorted by start time', () => {
    const res = mockResponse();

    api.list({ query: {} }, res);

    expect(res.json).toHaveBeenCalledWith([
      expect.objectContaining({ id: 1 }),
      expect.objectContaining({ id: 2 })
    ]);
  });

  test('trims and filters by activity and date', () => {
    const res = mockResponse();

    api.list(
      {
        query: {
          activity: '  vault ',
          date: '2026-10-09'
        }
      },
      res
    );

    expect(res.json).toHaveBeenCalledWith([
      expect.objectContaining({
        id: 1,
        activity: 'Vault of Glass'
      })
    ]);
  });

  test('does not return non-recruiting teams', () => {
    fireteams[0].status = 'full';

    const res = mockResponse();

    api.list({ query: {} }, res);

    expect(res.json).toHaveBeenCalledWith([
      expect.objectContaining({ id: 2 })
    ]);
  });
});

describe('create', () => {
  test('rejects requests missing required fields', () => {
    const res = mockResponse();

    api.create(
      {
        body: {
          activity: 'Raid'
        }
      },
      res
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Please complete the required fields.'
    });
  });

  test('creates a team and applies default values', () => {
    const res = mockResponse();

    const body = {
      activity: '  Nightfall ',
      activityType: '  Strike ',
      startTime: '2026-10-11T18:00',
      platform: ' PC ',
      bungieId: ' Guardian#1 ',
      ownerKey: ' owner-1 ',
      playersNeeded: 0,
      micRequired: true
    };

    api.create({ body }, res);

    expect(res.status).toHaveBeenCalledWith(201);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        activity: 'Nightfall',
        activityType: 'Strike',
        playersNeeded: 1,
        playersJoined: 0,
        duration: 'Not specified',
        experience: 'Any experience',
        micRequired: true,
        status: 'recruiting'
      })
    );

    expect(fireteams).toHaveLength(3);
  });
});

describe('join', () => {
  test('increments players and marks a team full when appropriate', () => {
    const res = mockResponse();

    api.join(
      {
        params: {
          id: 1
        }
      },
      res
    );

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        playersJoined: 3,
        status: 'full'
      })
    );
  });

  test('returns not found for an unknown team', () => {
    const res = mockResponse();

    api.join(
      {
        params: {
          id: 999
        }
      },
      res
    );

    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('rejects teams that are already full or no longer recruiting', () => {
    fireteams[0].playersJoined = fireteams[0].playersNeeded;

    const fullResponse = mockResponse();

    api.join(
      {
        params: {
          id: 1
        }
      },
      fullResponse
    );

    expect(fullResponse.status).toHaveBeenCalledWith(409);

    fireteams[0].playersJoined = 0;
    fireteams[0].status = 'completed';

    const closedResponse = mockResponse();

    api.join(
      {
        params: {
          id: 1
        }
      },
      closedResponse
    );

    expect(closedResponse.status).toHaveBeenCalledWith(409);
  });
});

describe('update', () => {
  test('rejects unknown teams and incorrect owners', () => {
    const missingResponse = mockResponse();

    api.update(
      {
        params: {
          id: 999
        },
        body: {}
      },
      missingResponse
    );

    expect(missingResponse.status).toHaveBeenCalledWith(404);

    const ownerResponse = mockResponse();

    api.update(
      {
        params: {
          id: 1
        },
        body: {
          ownerKey: 'wrong'
        }
      },
      ownerResponse
    );

    expect(ownerResponse.status).toHaveBeenCalledWith(403);
  });

  test('updates status for the correct owner and ignores invalid statuses', () => {
    const res = mockResponse();

    api.update(
      {
        params: {
          id: 1
        },
        body: {
          ownerKey: 'demo-owner',
          status: 'completed'
        }
      },
      res
    );

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'completed'
      })
    );

    api.update(
      {
        params: {
          id: 1
        },
        body: {
          ownerKey: 'demo-owner',
          status: 'invalid'
        }
      },
      res
    );

    expect(fireteams[0].status).toBe('completed');
  });
});

describe('remove', () => {
  test('rejects unknown teams and incorrect owners', () => {
    const missingResponse = mockResponse();

    api.remove(
      {
        params: {
          id: 999
        },
        body: {}
      },
      missingResponse
    );

    expect(missingResponse.status).toHaveBeenCalledWith(404);

    const ownerResponse = mockResponse();

    api.remove(
      {
        params: {
          id: 1
        },
        body: {
          ownerKey: 'wrong'
        }
      },
      ownerResponse
    );

    expect(ownerResponse.status).toHaveBeenCalledWith(403);
  });

  test('deletes a team for the correct owner', () => {
    const res = mockResponse();

    api.remove(
      {
        params: {
          id: 1
        },
        body: {
          ownerKey: 'demo-owner'
        }
      },
      res
    );

    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.end).toHaveBeenCalled();
    expect(
      fireteams.find(team => team.id === 1)
    ).toBeUndefined();
  });
});

test('index route renders the index view', () => {
  const res = {
    render: jest.fn()
  };

  routes.index({}, res);

  expect(res.render).toHaveBeenCalledWith('index');
});