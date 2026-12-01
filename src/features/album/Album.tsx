import { useQuery } from '@apollo/client/react'
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import {
  GetAllAboutAlbumDocument,
  type GetAllAboutAlbumQuery,
  type GetAllAboutAlbumQueryVariables,
} from '../../gql/operations'

type AlbumPageProps = {
  id: string
  onBack: () => void
}

function getStringField(value: unknown, fieldName: string): string | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined
  }

  const field = Object.entries(value).find(([name]) => name === fieldName)?.[1]
  return typeof field === 'string' ? field : undefined
}

function formatFieldLabel(field: string): string {
  const label = field
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function AlbumData({
  value,
  omittedFields = [],
}: {
  value: unknown
  omittedFields?: string[]
}) {
  if (value === null || value === undefined) {
    return <Typography variant="body2" color="text.secondary">Not available</Typography>
  }

  if (Array.isArray(value)) {
    return value.length > 0 ? (
      <Stack spacing={1}>
        {value.map((item, index) => (
          <Paper key={index} variant="outlined" sx={{ p: 1.5 }}>
            <AlbumData value={item} omittedFields={omittedFields} />
          </Paper>
        ))}
      </Stack>
    ) : (
      <Typography variant="body2" color="text.secondary">No details available</Typography>
    )
  }

  if (typeof value === 'object') {
    const fields = Object.entries(value)
      .filter(
        ([field]) =>
          field !== '__typename' &&
          !omittedFields.includes(field),
      )
      .sort(([firstField], [secondField]) => {
        const priority = (field: string) => (field === 'title' || field === 'song' ? 0 : 1)
        return priority(firstField) - priority(secondField)
      })
    return fields.length > 0 ? (
      <Stack component="dl" spacing={1} sx={{ m: 0 }}>
        {fields.map(([field, fieldValue]) => (
          <Box key={field}>
            {field !== 'song' && (
              <Typography component="dt" variant="body2" sx={{ fontWeight: 600 }}>
                {formatFieldLabel(field)}
              </Typography>
            )}
            <Box component="dd" sx={{ m: 0, mt: field === 'song' ? 0 : 0.25, pl: field === 'song' ? 0 : 1.5 }}>
              <AlbumData value={fieldValue} omittedFields={omittedFields} />
            </Box>
          </Box>
        ))}
      </Stack>
    ) : (
      <Typography variant="body2" color="text.secondary">No details available</Typography>
    )
  }

  if (typeof value === 'boolean') {
    return <Typography variant="body2">{value ? 'Yes' : 'No'}</Typography>
  }

  return (
    <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
      {String(value)}
    </Typography>
  )
}

function AlbumPage({ id, onBack }: AlbumPageProps) {
  const { data, loading, error } = useQuery<
    GetAllAboutAlbumQuery,
    GetAllAboutAlbumQueryVariables
  >(GetAllAboutAlbumDocument, {
    variables: { id },
    skip: !id,
    fetchPolicy: 'network-only',
  })
  const album = data?.getAllAboutAlbum
  const name = getStringField(album?.elasticsearch, 'name') ?? 'Album details'
  const bandName = getStringField(album?.elasticsearch, 'band') || getStringField(album?.elasticsearch, 'band_name')

  return (
    <Box component="main" sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        component="header"
        sx={{
          display: 'flex',
          minHeight: { xs: 68, sm: 76 },
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          px: { xs: 2.25, sm: 5, md: 9 },
          py: 1.75,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Link
          href="/"
          onClick={(event) => {
            event.preventDefault()
            onBack()
          }}
          underline="none"
          color="text.primary"
          aria-label="Music DiskOver home"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
        >
          <Typography component="span" variant="h6" aria-hidden="true" color="primary">
            ♫
          </Typography>
          <Typography component="span" variant="h6" sx={{ fontWeight: 700 }}>
            Music DiskOver
          </Typography>
        </Link>
        <Button
          type="button"
          variant="outlined"
          onClick={onBack}
          startIcon={<i className="fa-solid fa-arrow-left" aria-hidden="true" />}
        >
          Back to results
        </Button>
      </Box>

      <Box
        component="section"
        aria-labelledby="album-title"
        sx={{ width: 'calc(100% - 40px)', maxWidth: 1080, mx: 'auto', py: { xs: 5, sm: 8 } }}
      >
        <Typography
          component="h1"
          variant="h3"
          id="album-title"
          sx={{ overflowWrap: 'anywhere', textWrap: 'balance', fontWeight: 700, letterSpacing: '-0.055em', mb: 4 }}
        >
          Album: {name}{bandName && ` (${bandName})`}
        </Typography>

        {!id ? (
          <Alert severity="error" role="alert">
            <AlertTitle>Could not load album details</AlertTitle>
            The album URL must contain an album ID.
          </Alert>
        ) : loading ? (
          <Paper variant="outlined" sx={{ p: 4 }}>
            <Stack
              direction="row"
              spacing={1.5}
              role="status"
              sx={{ alignItems: 'center', justifyContent: 'center' }}
            >
              <CircularProgress size={20} />
              <Typography component="strong" variant="body1">
                Loading album details…
              </Typography>
            </Stack>
          </Paper>
        ) : error ? (
          <Alert severity="error" role="alert">
            <AlertTitle>Could not load album details</AlertTitle>
            {error.message}
          </Alert>
        ) : album ? (
          <Stack spacing={2}>
            <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
              {album.database ? (
                album.database.albumSongs.length > 0 ? (
                  <TableContainer
                    role="region"
                    aria-label="Album songs"
                    tabIndex={0}
                    sx={{ maxHeight: 480 }}
                  >
                    <Table stickyHeader sx={{ minWidth: 650 }}>
                      <caption style={{ captionSide: 'top', textAlign: 'left' }}>Album songs</caption>
                      <TableHead>
                        <TableRow>
                          <TableCell scope="col" sx={{ position: 'sticky', left: 0, zIndex: 3 }}>
                            Track#
                          </TableCell>
                          <TableCell scope="col">Hit</TableCell>
                          <TableCell scope="col">Song name</TableCell>
                          <TableCell scope="col">Achievement</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {album.database.albumSongs.map(({ song, songId, trackNumber }) => (
                          <TableRow key={`${songId}-${trackNumber}`}>
                            <TableCell sx={{ position: 'sticky', left: 0, bgcolor: 'background.paper' }}>
                              {trackNumber}
                            </TableCell>
                            <TableCell>
                              {song.hit && <i className="fa-solid fa-star" aria-hidden="true" />}
                              <Box
                                component="span"
                                sx={{
                                  position: 'absolute',
                                  width: '1px',
                                  height: '1px',
                                  p: 0,
                                  m: '-1px',
                                  overflow: 'hidden',
                                  clip: 'rect(0, 0, 0, 0)',
                                  whiteSpace: 'nowrap',
                                  border: 0,
                                }}
                              >
                                {song.hit ? 'Yes' : 'No'}
                              </Box>
                            </TableCell>
                            <TableCell
                              component="th"
                              scope="row"
                              sx={{ overflowWrap: 'anywhere' }}
                            >
                              {song.title}
                            </TableCell>
                            <TableCell>{song.achievement}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Typography variant="body2" color="text.secondary">No details available</Typography>
                )
              ) : (
                <Typography variant="body2" color="text.secondary">Not available</Typography>
              )}
            </Paper>
            <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
              <AlbumData value={album.elasticsearch} omittedFields={['name', 'es_id', 'band']} />
            </Paper>
          </Stack>
        ) : (
          <Alert severity="info">No album details were found.</Alert>
        )}
      </Box>
    </Box>
  )
}

export default AlbumPage
