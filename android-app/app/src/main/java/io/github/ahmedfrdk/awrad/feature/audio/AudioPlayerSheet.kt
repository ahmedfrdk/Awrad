package io.github.ahmedfrdk.awrad.feature.audio

import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Repeat
import androidx.compose.material.icons.rounded.RepeatOne
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import io.github.ahmedfrdk.awrad.core.audio.DownloadsSnapshot
import io.github.ahmedfrdk.awrad.domain.audio.AudioOfflineSource
import io.github.ahmedfrdk.awrad.domain.audio.AudioPlaybackState
import io.github.ahmedfrdk.awrad.domain.audio.AudioRepeatMode
import io.github.ahmedfrdk.awrad.domain.audio.AudioUrlBuilder
import io.github.ahmedfrdk.awrad.domain.audio.ReciterCatalog
import io.github.ahmedfrdk.awrad.domain.audio.ReciterInfo
import io.github.ahmedfrdk.awrad.domain.audio.SleepTimerOption

private val SPEED_OPTIONS = listOf(0.75f, 1.0f, 1.25f, 1.5f)
private val RECITER_FILTER_LABELS = listOf("الكل (29)", "توقيت دقيق (10)", "مرتل", "مجود")

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun AudioPlayerSheet(
    playback: AudioPlaybackState,
    downloads: DownloadsSnapshot,
    onTogglePlayPause: () -> Unit,
    onRetry: () -> Unit = onTogglePlayPause,
    onSeekTo: (Long) -> Unit,
    onNext: () -> Unit,
    onPrevious: () -> Unit,
    onSelectReciter: (ReciterInfo) -> Unit,
    onCycleRepeat: () -> Unit,
    onSpeedSelected: (Float) -> Unit,
    onSleepTimerSelected: (Int) -> Unit,
    onDownloadCurrent: () -> Unit,
    onCancelDownload: () -> Unit,
    onDeleteCurrentDownload: () -> Unit,
    onDismiss: () -> Unit
) {
    var showReciterDialog by remember { mutableStateOf(false) }

    val surahNum = playback.surahNumber
    val isDownloaded = surahNum != null && downloads.isDownloaded(playback.reciter.id, surahNum)
    val downloadProgress = if (surahNum != null) {
        downloads.progressFor(playback.reciter.id, surahNum)
    } else null

    val offlineBadgeText = when (playback.offlineSource) {
        AudioOfflineSource.SURAH_SLICE -> "آية مقطوعة محلياً بتوقيت دقيق (دون إنترنت)"
        AudioOfflineSource.AYAH_CLIP -> "مقطع آية محفوظ محلياً (دون إنترنت)"
        AudioOfflineSource.SURAH_FULL -> "سورة محفوظة محلياً (دون إنترنت)"
        AudioOfflineSource.NONE -> null
    }

    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 620.dp)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = if (playback.isAyahMode && playback.ayahNumber != null) {
                        "${playback.surahName} • آية ${playback.ayahNumber}"
                    } else {
                        playback.surahName.ifBlank { "القرآن الكريم" }
                    },
                    style = MaterialTheme.typography.headlineMedium,
                    color = MaterialTheme.colorScheme.primary
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = buildString {
                        append(playback.reciter.arabicName)
                        if (playback.reciter.hasExactTimings) append(" • توقيت دقيق")
                    },
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier
                        .clickable { showReciterDialog = true }
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                )
                if (playback.isAyahMode && playback.ayahRepeatTarget > 1) {
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = MaterialTheme.colorScheme.primaryContainer,
                        modifier = Modifier.padding(top = 4.dp)
                    ) {
                        Text(
                            text = "تكرار ${playback.ayahRepeatCurrent}/${playback.ayahRepeatTarget}",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 3.dp)
                        )
                    }
                }
                if (offlineBadgeText != null) {
                    Text(
                        text = offlineBadgeText,
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.padding(top = 4.dp)
                    )
                }
            }

            if (playback.errorMessage != null) {
                Surface(
                    shape = MaterialTheme.shapes.medium,
                    color = MaterialTheme.colorScheme.errorContainer,
                    contentColor = MaterialTheme.colorScheme.onErrorContainer,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = playback.errorMessage,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.weight(1f)
                        )
                        TextButton(onClick = onRetry) {
                            Text("إعادة")
                        }
                    }
                }
            }

            Column(modifier = Modifier.fillMaxWidth()) {
                val maxDur = playback.durationMs.coerceAtLeast(1L)
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                    Slider(
                        value = playback.positionMs.coerceIn(0L, maxDur).toFloat(),
                        onValueChange = { onSeekTo(it.toLong()) },
                        valueRange = 0f..maxDur.toFloat(),
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = AudioUrlBuilder.formatTimeMs(playback.positionMs),
                            style = MaterialTheme.typography.labelMedium
                        )
                        Text(
                            text = AudioUrlBuilder.formatTimeMs(playback.durationMs),
                            style = MaterialTheme.typography.labelMedium
                        )
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = onCycleRepeat) {
                    val icon = if (playback.repeatMode == AudioRepeatMode.REPEAT_ONE) {
                        Icons.Rounded.RepeatOne
                    } else {
                        Icons.Rounded.Repeat
                    }
                    Icon(
                        imageVector = icon,
                        contentDescription = playback.repeatMode.arabicLabel,
                        tint = if (playback.repeatMode == AudioRepeatMode.OFF) {
                            MaterialTheme.colorScheme.onSurfaceVariant
                        } else {
                            MaterialTheme.colorScheme.primary
                        }
                    )
                }
                IconButton(onClick = onNext) {
                    Icon(
                        imageVector = Icons.Rounded.SkipNext,
                        contentDescription = if (playback.isAyahMode) "الآية التالية" else "السورة التالية",
                        modifier = Modifier.size(30.dp)
                    )
                }
                FilledIconButton(
                    onClick = if (playback.errorMessage != null) onRetry else onTogglePlayPause,
                    shape = CircleShape,
                    modifier = Modifier.size(64.dp)
                ) {
                    when {
                        playback.isBuffering -> {
                            CircularProgressIndicator(
                                modifier = Modifier.size(26.dp),
                                color = MaterialTheme.colorScheme.onPrimary,
                                strokeWidth = 2.5.dp
                            )
                        }
                        playback.errorMessage != null -> {
                            Icon(
                                imageVector = Icons.Rounded.Refresh,
                                contentDescription = "إعادة المحاولة",
                                modifier = Modifier.size(30.dp)
                            )
                        }
                        else -> {
                            Icon(
                                imageVector = if (playback.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                contentDescription = if (playback.isPlaying) "إيقاف مؤقت" else "تشغيل",
                                modifier = Modifier.size(34.dp)
                            )
                        }
                    }
                }
                IconButton(onClick = onPrevious) {
                    Icon(
                        imageVector = Icons.Rounded.SkipPrevious,
                        contentDescription = if (playback.isAyahMode) "الآية السابقة" else "السورة السابقة",
                        modifier = Modifier.size(30.dp)
                    )
                }
                TextButton(
                    onClick = {
                        val idx = SPEED_OPTIONS.indexOfFirst { it == playback.playbackSpeed }
                        val nextSpeed = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.size]
                        onSpeedSelected(nextSpeed)
                    }
                ) {
                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                        Text(
                            text = "${playback.playbackSpeed}×",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                }
            }

            if (surahNum != null) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedButton(
                        onClick = { showReciterDialog = true },
                        modifier = Modifier.weight(1f)
                    ) {
                        Text("تغيير القارئ (29)")
                    }
                    when {
                        downloadProgress != null -> {
                            OutlinedButton(
                                onClick = onCancelDownload,
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("إلغاء (${(downloadProgress * 100).toInt()}%)")
                            }
                        }
                        isDownloaded -> {
                            OutlinedButton(
                                onClick = onDeleteCurrentDownload,
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Rounded.CheckCircle, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("محفوظة")
                                Spacer(modifier = Modifier.width(4.dp))
                                Icon(Icons.Rounded.Delete, contentDescription = null, modifier = Modifier.size(16.dp))
                            }
                        }
                        else -> {
                            OutlinedButton(
                                onClick = onDownloadCurrent,
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Rounded.Download, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("تحميل السورة")
                            }
                        }
                    }
                }
            }

            HorizontalDivider()
            Text("سرعة التلاوة", style = MaterialTheme.typography.titleMedium)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SPEED_OPTIONS.forEach { speed ->
                    FilterChip(
                        selected = playback.playbackSpeed == speed,
                        onClick = { onSpeedSelected(speed) },
                        label = {
                            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                                Text("${speed}×")
                            }
                        }
                    )
                }
            }

            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Icon(Icons.Rounded.Timer, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                Text(
                    text = if (playback.sleepTimerRemainingSec > 0) {
                        "مؤقت النوم (${AudioUrlBuilder.formatTimeMs(playback.sleepTimerRemainingSec * 1000L)})"
                    } else {
                        "مؤقت النوم"
                    },
                    style = MaterialTheme.typography.titleMedium
                )
            }
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SleepTimerOption.entries.forEach { option ->
                    val selected = (option.minutes == 0 && playback.sleepTimerRemainingSec == 0) ||
                        (option.minutes > 0 && playback.sleepTimerRemainingSec in 1..(option.minutes * 60))
                    FilterChip(
                        selected = selected && (option.minutes == 0 || playback.sleepTimerRemainingSec > 0),
                        onClick = { onSleepTimerSelected(option.minutes) },
                        label = { Text(option.arabicLabel) }
                    )
                }
            }
        }
    }

    if (showReciterDialog) {
        var filterIdx by remember { mutableIntStateOf(0) }
        val filtered = remember(filterIdx) {
            when (filterIdx) {
                1 -> ReciterCatalog.unifiedReciters.filter { it.hasExactTimings }
                2 -> ReciterCatalog.unifiedReciters.filter { it.style == "مرتل" }
                3 -> ReciterCatalog.unifiedReciters.filter { it.style == "مجود" }
                else -> ReciterCatalog.unifiedReciters
            }
        }

        AlertDialog(
            onDismissRequest = { showReciterDialog = false },
            title = { Text("اختيار القارئ") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        RECITER_FILTER_LABELS.forEachIndexed { idx, label ->
                            FilterChip(
                                selected = filterIdx == idx,
                                onClick = { filterIdx = idx },
                                label = { Text(label) }
                            )
                        }
                    }
                    Column(
                        modifier = Modifier
                            .heightIn(max = 360.dp)
                            .verticalScroll(rememberScrollState())
                    ) {
                        filtered.forEach { reciter ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        onSelectReciter(reciter)
                                        showReciterDialog = false
                                    }
                                    .padding(vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                RadioButton(
                                    selected = reciter.id == playback.reciter.id,
                                    onClick = {
                                        onSelectReciter(reciter)
                                        showReciterDialog = false
                                    }
                                )
                                Column {
                                    Text(reciter.arabicName, style = MaterialTheme.typography.bodyLarge)
                                    Text(
                                        text = if (reciter.hasExactTimings) {
                                            "${reciter.style} • توقيت دقيق لتقطيع الآيات محلياً"
                                        } else {
                                            "${reciter.style} • سورة كاملة ومقاطع آيات"
                                        },
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (reciter.hasExactTimings) {
                                            MaterialTheme.colorScheme.primary
                                        } else {
                                            MaterialTheme.colorScheme.onSurfaceVariant
                                        }
                                    )
                                }
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showReciterDialog = false }) { Text("إغلاق") }
            }
        )
    }
}
